import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { activeTemplate } from "@/store/states";
import {
  chooseIndicator,
  enterGlobe,
  inGlobe,
  leaveGlobe,
  leftGlobe,
  mapButton,
  until,
} from "../../support/globe";
import { analysisGroup, dataLayer, dataLayerId } from "../../support/layers";
import { bootExpert, TIMEOUT } from "../../support/template";

const STAC_ENDPOINT =
  "https://eoxhub-workspaces.github.io/eoxhub-test-catalog/catalog/catalog.json";
const MAIN_ID = "N1_NO2_monthly";
const MAIN_TITLE = "Nitrogen Dioxide (Monthly)";
const COMPARE_ID = "N2_CO2_mean";
const COMPARE_TITLE = "Carbon Dioxide from OMI (daily)";

// One boot, one journey: compare opened and closed while the globe is shown.
describe("expert template - compare mode in 3D", () => {
  /** @type {Awaited<ReturnType<typeof bootExpert>>} */
  let ctx;

  beforeAll(async () => {
    ctx = await bootExpert({ endpoint: STAC_ENDPOINT });
    const main = ctx.query("eox-map#main");
    await chooseIndicator(MAIN_TITLE);
    await until(() => ctx.store.selectedStac?.id === MAIN_ID, "main selected");
    await until(() => dataLayerId(main), "main data layer");
    await enterGlobe(ctx.container, main);
  });

  afterAll(() => ctx?.app.unmount());

  test("a compare indicator picked in 3D opens both maps on the globe", async () => {
    await userEvent.click(
      await until(() => mapButton("Compare mode"), "compare button"),
    );
    const picker = await until(
      () => document.querySelector("eox-itemfilter"),
      "compare picker",
    );
    await userEvent.click(
      page.elementLocator(picker).getByText(COMPARE_TITLE, { exact: true }),
    );

    await expect
      .poll(() => ctx.store.selectedCompareStac?.id, { timeout: TIMEOUT })
      .toBe(COMPARE_ID);
    expect(activeTemplate.value).toBe("compare");
    const compare = ctx.query("eox-map#compare");
    await until(
      () => dataLayer(analysisGroup(compare))?.properties?.id,
      "compare data layer",
    );
    await expect.poll(() => inGlobe(compare), { timeout: TIMEOUT }).toBe(true);
    expect(inGlobe(ctx.query("eox-map#main"))).toBe(true);
    expect(ctx.query(".v-alert")).toBeNull();
  });

  test("after closing compare, switching to 2D leaves the hidden compare map alone", async () => {
    const btn = mapButton("Close comparison");
    if (!btn) throw new Error("compare close button not shown");
    await userEvent.click(btn);
    await expect
      .poll(() => activeTemplate.value, { timeout: TIMEOUT })
      .toBe("expert");

    const main = ctx.query("eox-map#main");
    await leaveGlobe(ctx.container, main);

    await expect.poll(() => leftGlobe(main), { timeout: TIMEOUT }).toBe(true);
    // it follows `isGlobe` with its next collection
    expect(ctx.query("eox-map#compare").globeEnabled).toBe(true);
  });
});
