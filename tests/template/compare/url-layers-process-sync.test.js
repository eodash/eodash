import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { bootTemplate, TIMEOUT } from "../../support/template";
import { dataLayerId } from "../../support/layers";
import { decodeParam, encodeParam } from "@/utils/url-param-codec";
import { setDatetime } from "@/store/actions";

const STAC_ENDPOINT =
  "https://eoxhub-workspaces.github.io/eoxhub-test-catalog/catalog/catalog.json";
const INDICATOR_ID = "N1_NO2_monthly";
const PROCESS_INDICATOR_ID = "N2_CO2_mean";
const INDICATOR_TITLE = "Nitrogen Dioxide (Monthly)";
const PROCESS_INDICATOR_TITLE = "Carbon Dioxide from OMI (daily)";
const NO2_LAYER_KEY = `${INDICATOR_ID};:;${INDICATOR_TITLE}`;
const CO2_LAYER_KEY = `${PROCESS_INDICATOR_ID};:;${PROCESS_INDICATOR_TITLE}`;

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
  test("restores group visibility and layer visibility and opacity from url", async () => {
    const layersDelta = {
      AnalysisGroup: { visible: false },
      [NO2_LAYER_KEY]: {
        visible: false,
        opacity: 0.45,
      },
    };
    const encodedLayers = encodeParam(layersDelta);
    const initialUrl = `?template=expert&indicator=${INDICATOR_ID}&layers=${encodedLayers}`;

    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl,
    });

    try {
      await expect
        .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
        .toBe(INDICATOR_ID);

      const mapEl = ctx.query("eox-map#main");
      await expect
        .poll(() => dataLayerId(mapEl), { timeout: TIMEOUT })
        .toBeTruthy();

      const fullId = dataLayerId(mapEl);
      await expect
        .poll(() => mapEl.getLayerById(fullId)?.getVisible(), {
          timeout: TIMEOUT,
        })
        .toBe(false);
      const olLayer = mapEl.getLayerById(fullId);
      expect(olLayer?.getOpacity()).toBeCloseTo(0.45, 2);
      expect(mapEl.getLayerById("AnalysisGroup")?.getVisible()).toBe(false);

      await userEvent.click(
        page.getByRole("button", { name: "Reset layers to default" }),
      );

      await expect
        .poll(() => urlParam("layers"), { timeout: TIMEOUT })
        .toBeNull();
      await expect
        .poll(() => mapEl.getLayerById(fullId)?.getVisible(), {
          timeout: TIMEOUT,
        })
        .toBe(true);
      expect(mapEl.getLayerById(fullId)?.getOpacity()).toBe(1);
      expect(mapEl.getLayerById("AnalysisGroup")?.getVisible()).toBe(true);
    } finally {
      ctx.app.unmount();
    }
  });

  test("resets the group checkbox and raster configuration in the panel and on the map", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${INDICATOR_ID}`,
    });
    try {
      const map = ctx.query("eox-map#main");
      const layer = () => map.getLayerById(dataLayerId(map));
      const form = () =>
        ctx
          .query("eox-layercontrol")
          ?.shadowRoot?.querySelector(
            `[data-layer="${CSS.escape(dataLayerId(map) ?? "")}"] eox-layercontrol-layer-tools`,
          )
          ?.shadowRoot?.querySelector(
            "eox-layercontrol-layerconfig eox-jsonform",
          );
      const sourceParams = () => {
        const tileUrl = layer()?.getSource()?.getTileUrlFunction();
        const url = tileUrl?.([0, 0, 0], 1, map.map.getView().getProjection());
        return url ? new URL(url).searchParams : null;
      };
      const group = page
        .elementLocator(ctx.container)
        .locator(
          'css=eox-layercontrol [data-layer="AnalysisGroup"] > eox-layercontrol-layer-group > details > summary',
        );
      const groupVisibility = group.locator("label.visibility input");
      await expect.element(groupVisibility, { timeout: TIMEOUT }).toBeChecked();
      await expect
        .poll(() => form()?.value?.colormap_name, { timeout: TIMEOUT })
        .toBe("reds");
      const defaultValues = {
        colormap_name: "reds",
        vminmax: { vmin: 0, vmax: 1.08e16 },
      };
      const defaultRescale = Number(
        sourceParams()?.get("rescale")?.split(",")[1],
      );
      expect(defaultRescale).toBe(defaultValues.vminmax.vmax);

      const customValues = {
        colormap_name: "blues",
        vminmax: { vmin: 0, vmax: 1e15 },
      };
      form().editor.setValue({ ...form().value, ...customValues });
      await expect
        .poll(() => sourceParams()?.get("colormap_name"), { timeout: TIMEOUT })
        .toBe("blues");
      expect(Number(sourceParams()?.get("rescale")?.split(",")[1])).toBe(
        customValues.vminmax.vmax,
      );
      groupVisibility.element().click();
      await expect.element(groupVisibility).not.toBeChecked();
      expect(map.getLayerById("AnalysisGroup").getVisible()).toBe(false);

      await userEvent.click(
        page.getByRole("button", { name: "Reset layers to default" }),
      );
      await expect.element(groupVisibility, { timeout: TIMEOUT }).toBeChecked();
      await expect
        .poll(() => form()?.value, { timeout: TIMEOUT })
        .toMatchObject(defaultValues);
      expect(map.getLayerById("AnalysisGroup").getVisible()).toBe(true);
      expect(sourceParams()?.get("colormap_name")).toBe("reds");
      expect(Number(sourceParams()?.get("rescale")?.split(",")[1])).toBe(
        defaultRescale,
      );
      expect(urlParam("layers")).toBeNull();
    } finally {
      ctx.app.unmount();
    }
  });

  test("keeps edited opacity across a global time change and resets without moving the view", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${INDICATOR_ID}&layers=${encodeParam({ [NO2_LAYER_KEY]: { opacity: 0.4 } })}`,
    });
    try {
      const mapEl = ctx.query("eox-map#main");
      await expect
        .poll(() => dataLayerId(mapEl), { timeout: TIMEOUT })
        .toBeTruthy();
      const initialId = dataLayerId(mapEl);
      const opacity = page
        .elementLocator(ctx.container)
        .locator(
          `css=eox-layercontrol [data-layer="${CSS.escape(initialId)}"] [slot="opacity-content"] input[type="range"]`,
        );
      await userEvent.click(opacity);
      await userEvent.keyboard("{Home}");
      await expect
        .poll(() => decodeParam(urlParam("layers"))?.[NO2_LAYER_KEY]?.opacity, {
          timeout: TIMEOUT,
        })
        .toBe(0);

      await setDatetime("2023-08-01T00:00:00.000Z");
      const nextId = dataLayerId(mapEl);
      expect(nextId).not.toBe(initialId);
      expect(mapEl.getLayerById(nextId)?.getOpacity()).toBe(0);

      const view = mapEl.map.getView();
      const center = [900000, 2000000];
      view.setCenter(center);
      await userEvent.click(
        page.getByRole("button", { name: "Reset layers to default" }),
      );
      await expect
        .poll(() => mapEl.getLayerById(nextId)?.getOpacity(), {
          timeout: TIMEOUT,
        })
        .toBe(1);
      expect(mapEl.map.getView().getCenter()).toEqual(center);
      expect(urlParam("layers")).toBeNull();
    } finally {
      ctx.app.unmount();
    }
  });

  test("resets a restored process without removing the draw area or reopening its URL state", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${PROCESS_INDICATOR_ID}&process=${encodeParam({ example_parameter_1: 7, bbox: [20, 20, 25, 25] })}`,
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
    } finally {
      ctx.app.unmount();
    }
  });

  test("restores compare process and compare layers from url in compare mode", async () => {
    const compareLayersDelta = {
      [CO2_LAYER_KEY]: {
        visible: false,
        opacity: 0.6,
      },
    };
    const compareProcessDelta = {
      example_parameter_1: 7,
    };

    const initialUrl = `?template=compare&indicator=${INDICATOR_ID}&compareindicator=${PROCESS_INDICATOR_ID}&comparelayers=${encodeParam(
      compareLayersDelta,
    )}&compareprocess=${encodeParam(compareProcessDelta)}`;

    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl,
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
      const olLayer = compareMapEl.getLayerById(fullId);
      expect(olLayer?.getOpacity()).toBeCloseTo(0.6, 2);

      await expect
        .element(processSlider(ctx.container, "CompareMapProcess"), {
          timeout: TIMEOUT,
        })
        .toHaveValue("7");
    } finally {
      ctx.app.unmount();
    }
  });

  test("syncs layercontrol and process updates into url parameters and resets when switching indicator", async () => {
    const ctx = await bootTemplate({
      endpoint: STAC_ENDPOINT,
      initialUrl: `?template=expert&indicator=${PROCESS_INDICATOR_ID}`,
    });

    try {
      const mapEl = ctx.query("eox-map#main");
      await expect
        .poll(() => dataLayerId(mapEl), { timeout: TIMEOUT })
        .toContain(PROCESS_INDICATOR_ID);
      const fullId = dataLayerId(mapEl);
      const layerRow = page
        .elementLocator(ctx.container)
        .locator(
          `css=eox-layercontrol [data-layer="${CSS.escape(fullId)}"] eox-layercontrol-layer`,
        );
      const opacity = layerRow.locator(
        '[slot="opacity-content"] input[type="range"]',
      );
      const visibility = layerRow.locator("label.visibility");
      const process = processSlider(ctx.container, "Processes");
      await expect.element(process, { timeout: TIMEOUT }).toHaveValue("3");
      expect(urlParam("layers")).toBeNull();
      expect(urlParam("process")).toBeNull();

      await userEvent.click(opacity);
      await userEvent.keyboard("{Home}");
      await userEvent.click(visibility);
      await expect
        .poll(() => decodeParam(urlParam("layers"))?.[CO2_LAYER_KEY], {
          timeout: TIMEOUT,
        })
        .toMatchObject({ visible: false, opacity: 0 });

      await userEvent.click(process);
      await userEvent.keyboard("{End}");
      await expect
        .poll(() => decodeParam(urlParam("process")), { timeout: TIMEOUT })
        .toEqual({ example_parameter_1: 10 });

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
});
