import LayerGroup from "ol/layer/Group";
import { describe, expect, test } from "vitest";
import { computeMapLayersDelta } from "@/utils/layer-delta-helpers";
import {
  applyRestoredLayerProperties,
  readLayerOverrides,
} from "@/utils/layer-state-helpers";

/**
 * @param {import('@eox/map').EoxLayer[]} layers
 * @param {(id: string) => LayerGroup | undefined} [getLayerById]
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
    const baselines = {};
    const values = {};
    const state = { "coll;:;first": { config: { range: "10,80" } } };

    applyRestoredLayerProperties(layers, state, baselines, values);

    expect(getRange(target)).toBe("10,80");
    expect(readRescale(target.source.url)).toBe("10,80");
    expect(getRange(sibling)).toBe("0,100");
    expect(readRescale(sibling.source.url)).toBe("0,100");
    expect(computeMapLayersDelta(mapWith(layers), values, baselines)).toEqual(
      state,
    );
  });

  test("does not restore or serialize config overrides for a form that opted out", () => {
    const layer = createLayer("first", false);
    const baselines = {};
    const values = {};
    const edits = { "coll;:;first": { range: "10,80" } };
    const state = { "coll;:;first": { config: edits["coll;:;first"] } };

    applyRestoredLayerProperties([layer], state, baselines, values);

    expect(getRange(layer)).toBe("0,100");
    expect(readRescale(layer.source.url)).toBe("0,100");
    expect(values).toEqual({});
    expect(computeMapLayersDelta(mapWith([layer]), edits, baselines)).toEqual(
      {},
    );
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
});
