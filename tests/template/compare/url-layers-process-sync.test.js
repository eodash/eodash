import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { bootTemplate, TIMEOUT } from "../../support/template";
import { dataLayerId } from "../../support/layers";

const STAC_ENDPOINT =
  "https://eoxhub-workspaces.github.io/eoxhub-test-catalog/catalog/catalog.json";
const INDICATOR_ID = "N1_NO2_monthly";
const PROCESS_INDICATOR_ID = "N2_CO2_mean";
const INDICATOR_TITLE = "Nitrogen Dioxide (Monthly)";

// Hardcoded Base64url payloads (never computed via source codec in template tests):
// {"AnalysisGroup":{"visible":false},"N1_NO2_monthly;:;Nitrogen Dioxide (Monthly)":{"visible":false,"opacity":0.4}}
const ENCODED_NO2_LAYERS =
  "eyJBbmFseXNpc0dyb3VwIjp7InZpc2libGUiOmZhbHNlfSwiTjFfTk8yX21vbnRobHk7OjtOaXRyb2dlbiBEaW94aWRlIChNb250aGx5KSI6eyJ2aXNpYmxlIjpmYWxzZSwib3BhY2l0eSI6MC40fX0";
// {"N1_NO2_monthly;:;Nitrogen Dioxide (Monthly)":{"opacity":0}}
const ENCODED_NO2_OPACITY_ZERO =
  "eyJOMV9OTzJfbW9udGhseTs6O05pdHJvZ2VuIERpb3hpZGUgKE1vbnRobHkpIjp7Im9wYWNpdHkiOjB9fQ";
// {"example_parameter_1":7,"bbox":[20,20,25,25]}
const ENCODED_PROCESS_RESTORE =
  "eyJleGFtcGxlX3BhcmFtZXRlcl8xIjo3LCJiYm94IjpbMjAsMjAsMjUsMjVdfQ";
// {"N2_CO2_mean;:;Carbon Dioxide from OMI (daily)":{"visible":false,"opacity":0.6}}
const ENCODED_COMPARE_LAYERS =
  "eyJOMl9DTzJfbWVhbjs6O0NhcmJvbiBEaW94aWRlIGZyb20gT01JIChkYWlseSkiOnsidmlzaWJsZSI6ZmFsc2UsIm9wYWNpdHkiOjAuNn19";
// {"example_parameter_1":7}
const ENCODED_COMPARE_PROCESS = "eyJleGFtcGxlX3BhcmFtZXRlcl8xIjo3fQ";
// {"N2_CO2_mean;:;Carbon Dioxide from OMI (daily)":{"visible":false,"opacity":0}}
const ENCODED_CO2_HIDDEN_ZERO =
  "eyJOMl9DTzJfbWVhbjs6O0NhcmJvbiBEaW94aWRlIGZyb20gT01JIChkYWlseSkiOnsidmlzaWJsZSI6ZmFsc2UsIm9wYWNpdHkiOjB9fQ";
// {"example_parameter_1":10}
const ENCODED_PROCESS_TEN = "eyJleGFtcGxlX3BhcmFtZXRlcl8xIjoxMH0";

/** @param {Element} root @param {string} widgetId */
const processSlider = (root, widgetId) =>
  page
    .elementLocator(root)
    .locator(
      `css=#${widgetId} eox-jsonform [data-schemapath="root.example_parameter_1"] input[type="range"]`,
    );

/** @param {string} name */
const urlParam = (name) =>
  new URLSearchParams(window.location.search).get(name);

describe("url-state-sync: layers and process parameters", () => {
  test("restores layer/group overrides from url, keeps edits across global time change, and resets raster and group state", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${INDICATOR_ID}&layers=${ENCODED_NO2_LAYERS}`,
    });

    try {
      await expect
        .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
        .toBe(INDICATOR_ID);

      const mapEl = ctx.query("eox-map#main");
      await expect
        .poll(() => dataLayerId(mapEl), { timeout: TIMEOUT })
        .toBeTruthy();

      const initialId = dataLayerId(mapEl);
      await expect
        .poll(() => mapEl.getLayerById(initialId)?.getVisible(), {
          timeout: TIMEOUT,
        })
        .toBe(false);
      expect(mapEl.getLayerById(initialId)?.getOpacity()).toBeCloseTo(0.4, 2);
      expect(mapEl.getLayerById("AnalysisGroup")?.getVisible()).toBe(false);

      // Re-enable group visibility, re-enable layer visibility, then move opacity to 0
      const groupSummary = page
        .elementLocator(ctx.container)
        .locator(
          'css=eox-layercontrol [data-layer="AnalysisGroup"] > eox-layercontrol-layer-group > details > summary',
        );
      const groupVisibility = groupSummary.locator("label.visibility input");
      await expect
        .element(groupVisibility, { timeout: TIMEOUT })
        .not.toBeChecked();
      groupVisibility.element().click();
      await expect.element(groupVisibility, { timeout: TIMEOUT }).toBeChecked();

      const layerRow = page
        .elementLocator(ctx.container)
        .locator(
          `css=eox-layercontrol [data-layer="${CSS.escape(initialId)}"] eox-layercontrol-layer`,
        );
      const layerVisibility = layerRow.locator("label.visibility input");
      await expect
        .element(layerVisibility, { timeout: TIMEOUT })
        .not.toBeChecked();
      layerVisibility.element().click();
      await expect.element(layerVisibility, { timeout: TIMEOUT }).toBeChecked();
      const opacity = layerRow.locator(
        '[slot="opacity-content"] input[type="range"]',
      );
      await userEvent.click(opacity);
      await userEvent.keyboard("{Home}");
      await expect
        .poll(() => urlParam("layers"), { timeout: TIMEOUT })
        .toBe(ENCODED_NO2_OPACITY_ZERO);

      // Drive a global date change via the timecontrol widget event
      const timeControl = ctx.query("eox-timecontrol");
      const nextDate = new Date("2023-08-01T00:00:00.000Z");
      timeControl?.dispatchEvent(
        new CustomEvent("select", {
          detail: {
            date: [nextDate, nextDate],
            selectedItems: {
              [INDICATOR_ID]: [
                {
                  originalDate: "2023-08-01T00:00:00.000Z",
                  itemId: "2023-08",
                },
              ],
            },
          },
        }),
      );
      await expect
        .poll(() => dataLayerId(mapEl), { timeout: TIMEOUT })
        .not.toBe(initialId);
      const nextId = dataLayerId(mapEl);
      expect(mapEl.getLayerById(nextId)?.getOpacity()).toBe(0);

      // Change colormap via the layer config select input and reset without moving the view
      const colormapSelect = () =>
        /** @type {HTMLSelectElement | null | undefined} */ (
          ctx
            .query("eox-layercontrol")
            ?.shadowRoot?.querySelector(
              `[data-layer="${CSS.escape(nextId ?? "")}"] eox-layercontrol-layer-tools`,
            )
            ?.shadowRoot?.querySelector(
              'eox-layercontrol-layerconfig eox-jsonform select[name="root[colormap_name]"]',
            )
        );
      const sourceParams = () => {
        const tileUrl = mapEl
          .getLayerById(nextId)
          ?.getSource()
          ?.getTileUrlFunction();
        const url = tileUrl?.(
          [0, 0, 0],
          1,
          mapEl.map.getView().getProjection(),
        );
        return url ? new URL(url).searchParams : null;
      };
      await expect
        .poll(() => colormapSelect()?.value, { timeout: TIMEOUT })
        .toBe("reds");
      const selectEl = colormapSelect();
      if (selectEl) {
        selectEl.value = "blues";
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      }
      await expect
        .poll(() => sourceParams()?.get("colormap_name"), { timeout: TIMEOUT })
        .toBe("blues");

      const view = mapEl.map.getView();
      const center = [900000, 2000000];
      view.setCenter(center);

      await userEvent.click(
        page.getByRole("button", { name: "Reset layers to default" }),
      );
      await expect
        .poll(() => urlParam("layers"), { timeout: TIMEOUT })
        .toBeNull();
      await expect
        .poll(() => mapEl.getLayerById(nextId)?.getOpacity(), {
          timeout: TIMEOUT,
        })
        .toBe(1);
      expect(mapEl.getLayerById(nextId)?.getVisible()).toBe(true);
      expect(mapEl.getLayerById("AnalysisGroup")?.getVisible()).toBe(true);
      expect(sourceParams()?.get("colormap_name")).toBe("reds");
      expect(mapEl.map.getView().getCenter()).toEqual(center);
    } finally {
      ctx.app.unmount();
    }
  });

  test("restores and resets process parameters, syncs edits to URL, and clears on indicator switch", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${PROCESS_INDICATOR_ID}&process=${ENCODED_PROCESS_RESTORE}`,
    });
    try {
      const process = processSlider(ctx.container, "Processes");
      const drawArea = page
        .elementLocator(ctx.container)
        .locator("css=#Processes eox-jsonform eox-drawtools");
      await expect.element(process, { timeout: TIMEOUT }).toHaveValue("7");
      await expect.element(drawArea, { timeout: TIMEOUT }).toBeInTheDocument();
      const bbox = () =>
        ctx
          .query("#Processes eox-jsonform")
          ?.value?.bbox?.map((coordinate) => Number(coordinate.toFixed(8)));
      await expect.poll(bbox, { timeout: TIMEOUT }).toEqual([20, 20, 25, 25]);

      await userEvent.click(
        page.getByRole("button", { name: "Reset process form to default" }),
      );
      await expect.element(process, { timeout: TIMEOUT }).toHaveValue("3");
      await expect.element(drawArea, { timeout: TIMEOUT }).toBeInTheDocument();
      await expect.poll(bbox, { timeout: TIMEOUT }).toEqual([0, 0, 10, 10]);
      expect(urlParam("process")).toBeNull();

      // Edit layer + process controls, verify hardcoded URL params, then switch indicator
      const mapEl = ctx.query("eox-map#main");
      const fullId = dataLayerId(mapEl);
      const layerRow = page
        .elementLocator(ctx.container)
        .locator(
          `css=eox-layercontrol [data-layer="${CSS.escape(fullId)}"] eox-layercontrol-layer`,
        );
      await userEvent.click(
        layerRow.locator('[slot="opacity-content"] input[type="range"]'),
      );
      await userEvent.keyboard("{Home}");
      await userEvent.click(layerRow.locator("label.visibility"));
      await expect
        .poll(() => urlParam("layers"), { timeout: TIMEOUT })
        .toBe(ENCODED_CO2_HIDDEN_ZERO);

      await userEvent.click(process);
      await userEvent.keyboard("{End}");
      await expect
        .poll(() => urlParam("process"), { timeout: TIMEOUT })
        .toBe(ENCODED_PROCESS_TEN);

      await userEvent.click(
        page.getByRole("button", { name: "Select indicator" }),
      );
      await userEvent.click(page.getByText(INDICATOR_TITLE, { exact: true }));
      await expect
        .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
        .toBe(INDICATOR_ID);
      await expect
        .poll(() => [urlParam("layers"), urlParam("process")], {
          timeout: TIMEOUT,
        })
        .toEqual([null, null]);
    } finally {
      ctx.app.unmount();
    }
  });

  test("restores compare process and compare layers from url in compare mode", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=compare&indicator=${INDICATOR_ID}&compareindicator=${PROCESS_INDICATOR_ID}&comparelayers=${ENCODED_COMPARE_LAYERS}&compareprocess=${ENCODED_COMPARE_PROCESS}`,
    });

    try {
      await expect
        .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
        .toBe(INDICATOR_ID);
      await expect
        .poll(() => ctx.store.selectedCompareStac?.id, { timeout: TIMEOUT })
        .toBe(PROCESS_INDICATOR_ID);

      const compareMapEl = ctx.query("eox-map#compare");
      await expect
        .poll(() => dataLayerId(compareMapEl), { timeout: TIMEOUT })
        .toBeTruthy();

      const fullId = dataLayerId(compareMapEl);
      await expect
        .poll(() => compareMapEl.getLayerById(fullId)?.getVisible(), {
          timeout: TIMEOUT,
        })
        .toBe(false);
      expect(compareMapEl.getLayerById(fullId)?.getOpacity()).toBeCloseTo(
        0.6,
        2,
      );

      await expect
        .element(processSlider(ctx.container, "CompareMapProcess"), {
          timeout: TIMEOUT,
        })
        .toHaveValue("7");
    } finally {
      ctx.app.unmount();
    }
  });
});
