import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import { activeTemplate, compareIndicator } from "@/store/states";
import { analysisGroup, dataLayer } from "../../support/layers";
import { bootExpert, TIMEOUT } from "../../support/template";

const STAC_ENDPOINT =
  "https://eoxhub-workspaces.github.io/eoxhub-test-catalog/catalog/catalog.json";
const MAIN_ID = "N1_NO2_monthly";
const MAIN_TITLE = "Nitrogen Dioxide (Monthly)";
const COMPARE_ID = "N2_CO2_mean";
const COMPARE_TITLE = "Carbon Dioxide from OMI (daily)";

// One boot, one user journey; each test is a step.
describe("expert template - compare mode", () => {
  /** @type {Awaited<ReturnType<typeof bootExpert>>} */
  let ctx;
  // `eox-map` dispatches `layerschanged` once per `set layers`, so these count
  // how many times the app wrote each pane. Compare mode writes #compare, so a
  // single counter on #main would miss the write it is meant to guard.
  let mapWrites = 0;
  let compareMapWrites = 0;

  /** The map button whose tooltip text matches (icon buttons have no name). */
  const btnByTooltip = (/** @type {string} */ text) =>
    /** @type {HTMLElement | undefined} */ (
      [...document.querySelectorAll(".map-buttons button")].find((b) =>
        b.textContent?.includes(text),
      )
    );

  beforeAll(async () => {
    ctx = await bootExpert({ endpoint: STAC_ENDPOINT });
    ctx
      .query("eox-map#main")
      .addEventListener("layerschanged", () => mapWrites++);
    ctx
      .query("eox-map#compare")
      .addEventListener("layerschanged", () => compareMapWrites++);
  });

  afterAll(() => ctx?.app.unmount());

  test("boots in expert with no compare selection", () => {
    expect(ctx.store.selectedCompareStac).toBeFalsy();
    expect(ctx.query(".v-alert")).toBeNull();
  });

  test("selecting a main indicator reveals the compare button", async () => {
    await expect
      .poll(() => document.querySelector("eox-itemfilter"), {
        timeout: TIMEOUT,
      })
      .toBeTruthy();
    mapWrites = 0;
    await userEvent.click(page.getByText(MAIN_TITLE, { exact: true }));

    await expect
      .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
      .toBe(MAIN_ID);
    await expect
      .poll(() => btnByTooltip("Compare mode"), { timeout: TIMEOUT })
      .toBeTruthy();

    // the render lands after the store settles
    await expect.poll(() => mapWrites, { timeout: TIMEOUT }).toBeGreaterThan(0);
    expect(mapWrites).toBe(1);
  });

  test("the Compare button opens the picker and loads a second indicator", async () => {
    // Both pickers list the same collections, so the main one must be gone
    // before opening the compare one or the title would be ambiguous.
    await expect
      .poll(() => document.querySelectorAll("eox-itemfilter").length, {
        timeout: TIMEOUT,
      })
      .toBe(0);

    const btn = btnByTooltip("Compare mode");
    if (!btn) throw new Error("compare button not shown");
    await userEvent.click(btn);

    await expect
      .poll(() => document.querySelectorAll("eox-itemfilter").length, {
        timeout: TIMEOUT,
      })
      .toBe(1);
    mapWrites = 0;
    compareMapWrites = 0;
    await userEvent.click(page.getByText(COMPARE_TITLE, { exact: true }));

    await vi.waitFor(
      () => {
        if (ctx.store.selectedCompareStac?.id !== COMPARE_ID) {
          throw new Error("compare indicator not loaded");
        }
      },
      { timeout: TIMEOUT },
    );
    // Switched to the compare template; the main indicator stays put.
    expect(activeTemplate.value).toBe("compare");
    expect(compareIndicator.value).toBeTruthy();
    expect(ctx.store.selectedStac?.id).toBe(MAIN_ID);

    await vi.waitFor(
      () => {
        const layer = dataLayer(analysisGroup(ctx.query("eox-map#compare")));
        if (!layer?.properties?.id) {
          throw new Error("compare data layer not built");
        }
      },
      { timeout: TIMEOUT },
    );
    // picking a compare indicator builds the compare pane and leaves main alone
    expect([mapWrites, compareMapWrites]).toEqual([0, 1]);
  });

  test("the compare pane renders the second indicator's layer and control", async () => {
    // eox-map#compare always exists; a built data layer is the real proof.
    await vi.waitFor(
      () => {
        const layer = dataLayer(analysisGroup(ctx.query("eox-map#compare")));
        if (!layer?.properties?.id || !layer.properties?.title) {
          throw new Error("compare data layer not built");
        }
      },
      { timeout: TIMEOUT },
    );
    // Main + compare = two eox-layercontrol.
    await expect
      .poll(() => document.querySelectorAll("eox-layercontrol").length, {
        timeout: TIMEOUT,
      })
      .toBeGreaterThan(1);
    expect(ctx.query(".v-alert")).toBeNull();
  });

  test("hydrates compare geometry without fitting the shared view", async () => {
    const main = ctx.query("eox-map#main");
    const compare = ctx.query("eox-map#compare");
    const view = main.map.getView();
    await expect.poll(() => compare.map.getView()).toBe(view);

    const source = new VectorSource();
    const layer = new VectorLayer({ source });
    const geometry = JSON.stringify({
      type: "Feature",
      geometry: { type: "Point", coordinates: [5, 5] },
      properties: {},
    });
    const onFeatures = vi.fn();
    compare.addEventListener("addfeatures", onFeatures);
    const fit = vi.spyOn(view, "fit");
    try {
      compare.parseTextToFeature(geometry, layer, compare, true, false);
      expect(source.getFeatures()).toHaveLength(1);
      expect(onFeatures).toHaveBeenCalledOnce();
      expect(fit).not.toHaveBeenCalled();
      expect(view.fit).toBe(fit);

      compare.parseTextToFeature(geometry, layer, compare, true, false, true);
      expect(fit).toHaveBeenCalledOnce();
    } finally {
      compare.removeEventListener("addfeatures", onFeatures);
      fit.mockRestore();
      view.cancelAnimations();
    }
  });

  test("closing compare leaves the main map where the user left it", async () => {
    const mainMap = ctx.query("eox-map#main");
    const CENTER = [1500000, 6000000];
    // A pan as the user makes it: the view moves and the map settles on it.
    const moved = new Promise((resolve) =>
      mainMap.map.once("moveend", resolve),
    );
    mainMap.map.getView().setCenter(CENTER);
    await moved;

    const btn = btnByTooltip("Close comparison");
    if (!btn) throw new Error("compare close button not shown");
    await userEvent.click(btn);

    await expect
      .poll(() => activeTemplate.value, { timeout: TIMEOUT })
      .toBe("expert");

    const after = ctx.query("eox-map#main");
    expect(after).toBe(mainMap);
    expect(after.map.getView().getCenter()).toEqual(CENTER);
  });
});
