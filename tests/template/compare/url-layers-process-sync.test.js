import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { bootTemplate, TIMEOUT } from "../../support/template";
import { dataLayerId } from "../../support/layers";

const STAC_ENDPOINT =
  "https://eoxhub-workspaces.github.io/eoxhub-test-catalog/catalog/catalog.json";
const INDICATOR_ID = "N1_NO2_monthly";
const PROCESS_INDICATOR_ID = "N2_CO2_mean";

// Hardcoded Base64url payloads (never computed via source codec in template tests):
// {"N2_CO2_mean;:;Carbon Dioxide from OMI (daily)":{"visible":false,"opacity":0.6}}
const ENCODED_COMPARE_LAYERS =
  "eyJOMl9DTzJfbWVhbjs6O0NhcmJvbiBEaW94aWRlIGZyb20gT01JIChkYWlseSkiOnsidmlzaWJsZSI6ZmFsc2UsIm9wYWNpdHkiOjAuNn19";
// {"example_parameter_1":7}
const ENCODED_COMPARE_PROCESS = "eyJleGFtcGxlX3BhcmFtZXRlcl8xIjo3fQ";

/** @param {Element} root @param {string} widgetId */
const processSlider = (root, widgetId) =>
  page
    .elementLocator(root)
    .locator(
      `css=#${widgetId} eox-jsonform [data-schemapath="root.example_parameter_1"] input[type="range"]`,
    );

describe("compare template - comparelayers and compareprocess URL sync", () => {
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
