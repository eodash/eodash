import LayerGroup from "ol/layer/Group";
import TileLayer from "ol/layer/Tile";
import { ref } from "vue";
import { describe, expect, test } from "vitest";
import { computeMapLayersDelta } from "@/utils/layer-delta-helpers";
import {
  applyRestoredLayerProperties,
  readLayerOverrides,
  recordLayerConfigEdit,
  toShortLayerKey,
} from "@/utils/layer-state-helpers";

const createPanelSide = () => ({
  overrides: ref(null),
  values: ref({}),
  baseline: ref({}),
  baselineDatetimes: ref({}),
  initializedEditors: new Set(),
  resetting: ref(false),
});

/**
 * @param {import('@eox/map').EoxLayer[]} layers
 * @param {(id: string) => import('ol/layer/Base').default | undefined} [getLayerById]
 */
const mapWith = (layers, getLayerById) =>
  /** @type {import('@eox/map').EOxMap} */ (
    /** @type {unknown} */ ({ layers, getLayerById })
  );

/**
 * @param {string} asset
 * @param {boolean} persist
 * @returns {import('@eox/map/src/layers').EOxLayerType<'Tile', 'XYZ'>}
 */
const createLayer = (asset, persist = true) => ({
  type: "Tile",
  source: {
    type: "XYZ",
    url: "https://tiles.example/{z}/{x}/{y}?rescale=0%2C100",
  },
  properties: {
    id: `coll;:;item;:;${asset}`,
    layerConfig: {
      type: "tileUrl",
      schema: {
        options: { persist_state: persist },
        properties: {
          range: { type: "string", default: "0,100" },
          rescale: {
            type: "string",
            template: "{{range}}",
            watch: { range: "range" },
          },
        },
      },
    },
  },
});

const getRange = (/** @type {import('@eox/map').EoxLayer} */ layer) =>
  layer.properties?.layerConfig.schema.properties.range.default;

const readRescale = (/** @type {string} */ url) =>
  new URL(url).searchParams.get("rescale");

describe("layer URL state", () => {
  test("ignores malformed fields without dropping valid sibling fields", () => {
    expect(
      readLayerOverrides({
        "coll;:;first": { visible: false, opacity: -0.3, config: [3] },
        "coll;:;second": { opacity: 3, datetime: "not a date" },
        "coll;:;third": { opacity: 0, group: "baselayer" },
      }),
    ).toEqual({
      "coll;:;first": { visible: false },
      "coll;:;third": { opacity: 0 },
    });
    expect(readLayerOverrides([{ opacity: 0.1 }])).toBeNull();
  });

  test("only matches a canonical layer key, not another layer's bare link or collection ID", () => {
    const layer = createLayer("first");
    const state = {
      coll: { visible: false },
      first: { opacity: 0.2 },
      "coll;:;item;:;first": { opacity: 0.4 },
    };
    expect(applyRestoredLayerProperties([layer], state)).toBe(false);
    expect(layer.visible).toBeUndefined();
    expect(layer.opacity).toBeUndefined();
  });
  test("restores a config on its matching layer and retains its delta on sync", () => {
    const target = createLayer("first");
    const sibling = createLayer("second");
    const layers = [target, sibling];
    const panel = createPanelSide();
    const state = { "coll;:;first": { config: { range: "10,80" } } };

    applyRestoredLayerProperties(layers, state, panel);

    expect(getRange(target)).toBe("10,80");
    expect(readRescale(target.source.url)).toBe("10,80");
    expect(getRange(sibling)).toBe("0,100");
    expect(readRescale(sibling.source.url)).toBe("0,100");
    expect(
      computeMapLayersDelta(
        mapWith(layers),
        panel.values.value,
        panel.baseline.value,
      ),
    ).toEqual(state);
  });

  test("does not restore or serialize config overrides for a form that opted out", () => {
    const layer = createLayer("first", false);
    const panel = createPanelSide();
    const edits = { "coll;:;first": { range: "10,80" } };
    const state = { "coll;:;first": { config: edits["coll;:;first"] } };

    applyRestoredLayerProperties([layer], state, panel);

    expect(getRange(layer)).toBe("0,100");
    expect(readRescale(layer.source.url)).toBe("0,100");
    expect(panel.values.value).toEqual({});
    expect(
      computeMapLayersDelta(mapWith([layer]), edits, panel.baseline.value),
    ).toEqual({});
  });

  test("round-trips group visibility without changing the child layer's visibility", () => {
    const child = createLayer("first");
    /** @type {import('@eox/map/src/layers').EOxLayerTypeGroup} */
    const group = {
      type: "Group",
      properties: { id: "AnalysisGroup" },
      layers: [child],
    };
    const olGroup = new LayerGroup({ visible: false });
    const layers = [group];
    const state = computeMapLayersDelta(
      mapWith(layers, (id) => (id === "AnalysisGroup" ? olGroup : undefined)),
    );
    expect(state).toEqual({ AnalysisGroup: { visible: false } });

    applyRestoredLayerProperties(layers, state);

    expect(group.visible).toBe(false);
    expect(group.properties?.defaultVisible).toBe(true);
    expect(child.visible).toBeUndefined();
  });

  test("clearLayerDatetimeOverrides drops per-layer datetime overrides and resets baselineDatetimes so global timeline changes do not pollute URL", async () => {
    const {
      clearLayerCustomizations,
      clearLayerDatetimeOverrides,
      layerPanelState,
    } = await import("@/utils/states");
    clearLayerCustomizations(false);
    try {
      const initialLayer = {
        ...createLayer("first"),
        properties: {
          ...createLayer("first").properties,
          layerDatetime: {
            controlValues: [
              "2024-01-01T00:00:00.000Z",
              "2024-02-01T00:00:00.000Z",
            ],
            currentStep: "2024-02-01T00:00:00.000Z",
          },
        },
      };
      layerPanelState.main.overrides.value = {
        "coll;:;first": {
          opacity: 0.5,
          datetime: "2024-01-01T00:00:00.000Z",
        },
      };
      applyRestoredLayerProperties(
        [initialLayer],
        layerPanelState.main.overrides.value,
        layerPanelState.main,
      );
      expect(layerPanelState.main.baselineDatetimes.value["coll;:;first"]).toBe(
        "2024-02-01T00:00:00.000Z",
      );

      // Global datetime change clears both the pinned datetime override and stale baselineDatetimes
      clearLayerDatetimeOverrides(false);
      expect(layerPanelState.main.overrides.value).toEqual({
        "coll;:;first": { opacity: 0.5 },
      });
      expect(layerPanelState.main.baselineDatetimes.value).toEqual({});

      // Rebuilding at a new global date records 2024-01-01 as the new layer baseline, avoiding bogus datetime deltas
      const rebuiltAtJan = {
        ...createLayer("first"),
        properties: {
          ...createLayer("first").properties,
          layerDatetime: {
            controlValues: [
              "2024-01-01T00:00:00.000Z",
              "2024-02-01T00:00:00.000Z",
            ],
            currentStep: "2024-01-01T00:00:00.000Z",
          },
        },
      };
      applyRestoredLayerProperties(
        [rebuiltAtJan],
        layerPanelState.main.overrides.value,
        layerPanelState.main,
      );
      expect(computeMapLayersDelta(mapWith([rebuiltAtJan]))).toEqual({
        "coll;:;first": {
          opacity: 0.5,
        },
      });
    } finally {
      clearLayerCustomizations(false);
    }
  });

  test("excludes watched template fields defined inside oneOf and $ref layerConfig schemas", () => {
    /** @type {import('@eox/map').EoxLayer} */
    const layer = {
      type: "Tile",
      source: { type: "XYZ", url: "https://tiles.example/{z}/{x}/{y}" },
      properties: {
        id: "coll;:;item;:;bands",
        layerConfig: {
          type: "tileUrl",
          schema: {
            definitions: {
              rescale: {
                type: "string",
                template: "{{rescaleminmax.min}},{{rescaleminmax.max}}",
                watch: { rescaleminmax: "rescaleminmax" },
              },
            },
            oneOf: [
              {
                properties: {
                  colormap_name: { type: "string", default: "viridis" },
                  rescaleminmax: {
                    type: "object",
                    properties: {
                      min: { type: "number", default: 0 },
                      max: { type: "number", default: 1 },
                    },
                  },
                  rescale: { $ref: "#/definitions/rescale" },
                },
              },
            ],
          },
        },
      },
    };
    const panel = createPanelSide();
    applyRestoredLayerProperties([layer], null, panel);

    expect(
      computeMapLayersDelta(
        mapWith([layer]),
        {
          "coll;:;bands": {
            colormap_name: "viridis",
            rescaleminmax: { min: 0, max: 1 },
            rescale: "0,1",
          },
        },
        panel.baseline.value,
      ),
    ).toEqual({});
  });

  test("seeds default variable baseline for autofill GeoZarr layers", () => {
    /** @type {import('@eox/map').EoxLayer} */
    const zarrLayer = {
      type: "WebGLTile",
      source: { type: "GeoZarr", url: "https://x.zarr", bands: ["bandA"] },
      properties: {
        id: "cube;:;item;:;0",
        layerConfig: {
          type: "style",
          autofill: true,
          style: true,
          schema: { type: "object", autofill: true, properties: {} },
        },
      },
    };
    const panel = createPanelSide();
    applyRestoredLayerProperties(
      [zarrLayer],
      { "cube;:;0": { config: { variable: "bandB" } } },
      panel,
    );
    expect(panel.baseline.value["cube;:;0"]).toEqual({ variable: "bandA" });
    expect(zarrLayer.source.bands).toEqual(["bandB"]);
  });

  test("restores datetime onto a GeoZarr cube layer even when initial layerDatetime was omitted and retains the delta across OL slice initialization", () => {
    /** @type {import('@eox/map').EoxLayer} */
    const zarrLayer = {
      type: "WebGLTile",
      source: { type: "GeoZarr", url: "https://x.zarr", bands: ["vv"] },
      properties: { id: "cube;:;item;:;0" },
    };
    applyRestoredLayerProperties([zarrLayer], {
      "cube;:;0": { datetime: "2024-06-01T00:00:00.000Z" },
    });
    expect(zarrLayer.properties?.layerDatetime).toEqual({
      currentStep: "2024-06-01T00:00:00.000Z",
    });

    // Before OL GeoZarr slice discovery finishes, delta still preserves the restored datetime
    expect(computeMapLayersDelta(mapWith([zarrLayer]))).toEqual({
      "cube;:;0": { datetime: "2024-06-01T00:00:00.000Z" },
    });

    // After OL GeoZarr slice discovery populates controlValues[0] = 2024-01-01, baseline resolves to slice 0
    const olZarr = new TileLayer({
      properties: {
        id: "cube;:;item;:;0",
        layerDatetime: {
          sliceMap: {
            "2024-01-01T00:00:00.000Z": 0,
            "2024-06-01T00:00:00.000Z": 1,
          },
          controlValues: [
            "2024-01-01T00:00:00.000Z",
            "2024-06-01T00:00:00.000Z",
          ],
          currentStep: "2024-06-01T00:00:00.000Z",
        },
      },
    });
    expect(
      computeMapLayersDelta(
        mapWith([zarrLayer], (id) =>
          id === "cube;:;item;:;0" ? olZarr : undefined,
        ),
      ),
    ).toEqual({
      "cube;:;0": { datetime: "2024-06-01T00:00:00.000Z" },
    });
  });

  test("toShortLayerKey strips transient item and projection segments without colliding sibling assets", () => {
    expect(toShortLayerKey("coll;:;item1;:;linkA;:;EPSG:3857")).toBe(
      "coll;:;linkA",
    );
    expect(toShortLayerKey("coll;:;item1;:;0")).toBe("coll;:;0");
    expect(toShortLayerKey("coll;:;item1;:;1")).toBe("coll;:;1");
    expect(toShortLayerKey("coll;:;mosaic")).toBe("coll;:;mosaic");
    expect(toShortLayerKey("osm;:;EPSG:3857")).toBe("osm");
    expect(toShortLayerKey("geodb-collection")).toBe("geodb-collection");
  });

  test("preserves restored minmax delta on autofill GeoZarr default band across subsequent editor updates", () => {
    /** @type {import('@eox/map').EoxLayer} */
    const zarrLayer = {
      type: "WebGLTile",
      source: { type: "GeoZarr", url: "https://x.zarr", bands: ["vv"] },
      properties: {
        id: "cube;:;item;:;0",
        layerConfig: {
          type: "style",
          autofill: true,
          style: true,
          schema: { type: "object", autofill: true, properties: {} },
        },
      },
    };
    const panel = createPanelSide();
    panel.overrides.value = {
      "cube;:;0": { config: { minmax: { min: -12, max: -2 } } },
    };
    applyRestoredLayerProperties([zarrLayer], panel.overrides.value, panel);

    // First mount emits restored minmax
    recordLayerConfigEdit(
      panel,
      "cube;:;item;:;0",
      { variable: "vv", minmax: { min: -12, max: -2 } },
      { isAutofillGeoZarr: true },
    );
    // Subsequent editor update (e.g. after metadata bounds or user edit) must NOT absorb restored minmax into baseline
    recordLayerConfigEdit(
      panel,
      "cube;:;item;:;0",
      { variable: "vv", minmax: { min: -10, max: -2 } },
      { isAutofillGeoZarr: true },
    );
    expect(panel.baseline.value["cube;:;0"]).toEqual({ variable: "vv" });
    expect(
      computeMapLayersDelta(
        mapWith([zarrLayer]),
        panel.values.value,
        panel.baseline.value,
      ),
    ).toEqual({
      "cube;:;0": { config: { minmax: { min: -10, max: -2 } } },
    });
  });

  test("applies restored config overrides onto stateless frame builds without mutating live panel state", () => {
    const layer = createLayer("link");
    const panel = createPanelSide();
    applyRestoredLayerProperties(
      [layer],
      { "coll;:;link": { opacity: 0.4, config: { range: "10,90" } } },
      undefined,
    );
    expect(layer.opacity).toBe(0.4);
    expect(readRescale(layer.source.url)).toBe("10,90");
    expect(getRange(layer)).toBe("10,90");
    expect(panel.values.value).toEqual({});
  });
});
