import { describe, expect, test } from "vitest";
import {
  diffFormValues,
  extractSchemaDefaults,
  sanitizeFormValue,
} from "@/utils/process-state-helpers";
import {
  applyRestoredLayerProperties,
  toShortLayerKey,
} from "@/utils/layer-state-helpers";
import { computeMapLayersDelta } from "@/utils/layer-delta-helpers";

describe("process-state-helpers", () => {
  test("preserves exact coordinates in form values without rounding", () => {
    const coords = [12.34567891234, 45.67891234567];
    expect(sanitizeFormValue(coords)).toEqual([12.34567891234, 45.67891234567]);
  });

  test("computes delta between form values and baseline while ignoring empty defaults", () => {
    const baseline = {
      date_start: "2024-01-01",
      num: 5,
    };
    const current = {
      date_start: "2024-01-01", // unchanged
      num: 10, // changed
      empty_arr: [], // omitted because baseline has no key and value is empty
      bbox: [10.123456789, 20.123456789, 11.123456789, 21.123456789],
    };

    const delta = diffFormValues(current, baseline);
    expect(delta).toEqual({
      num: 10,
      bbox: [10.123456789, 20.123456789, 11.123456789, 21.123456789],
    });
  });

  test("extracts schema defaults from top-level and combinator branches", () => {
    const schema = {
      type: "object",
      properties: {
        a: { type: "number", default: 3 },
        b: { type: "string" },
      },
      oneOf: [
        {
          properties: {
            c: { type: "string", default: "first" },
          },
        },
      ],
    };
    expect(extractSchemaDefaults(schema)).toEqual({ a: 3, c: "first" });
  });

  test("serializes native OL features with properties and geometry", () => {
    const mockFeature = {
      ol_uid: "42",
      getId: () => "feat-1",
      getProperties: () => ({
        id: "feat-1",
        cluster_id: "7",
        _internal: true,
        geometry: { ignored: true },
      }),
      getGeometry: () => ({
        getType: () => "Point",
        getCoordinates: () => [16.37, 48.21],
      }),
    };
    expect(sanitizeFormValue(mockFeature)).toEqual({
      type: "Feature",
      id: "feat-1",
      properties: {
        id: "feat-1",
        cluster_id: "7",
      },
      geometry: {
        type: "Point",
        coordinates: [16.37, 48.21],
      },
    });
  });
});

describe("layer-state-helpers and layer-delta-helpers", () => {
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

  test("applyRestoredLayerProperties and computeMapLayersDelta keep sibling assets isolated and exclude template watch fields", () => {
    const layers = [
      {
        type: "Group",
        properties: { id: "AnalysisGroup" },
        layers: [
          {
            type: "Tile",
            properties: {
              id: "coll;:;item1;:;0",
              visible: true,
              layerConfig: {
                type: "tileUrl",
                schema: {
                  properties: {
                    vminmax: { type: "string", default: "0,100" },
                    rescale: {
                      type: "string",
                      template: "{{vminmax}}",
                      watch: { vminmax: "vminmax" },
                    },
                  },
                },
              },
            },
          },
          {
            type: "Tile",
            properties: {
              id: "coll;:;item1;:;1",
              visible: false,
            },
          },
        ],
      },
    ];

    const baselineConfig = {};
    applyRestoredLayerProperties(
      layers,
      {
        "coll;:;0": { visible: false, opacity: 0.4 },
      },
      baselineConfig,
    );

    const firstAsset = layers[0].layers[0];
    const secondAsset = layers[0].layers[1];
    expect(firstAsset.visible).toBe(false);
    expect(firstAsset.opacity).toBe(0.4);
    expect(firstAsset.properties.defaultVisible).toBe(true);
    // Sibling asset must keep its own default visibility
    expect(secondAsset.properties.visible).toBe(false);
    expect(secondAsset.properties.defaultVisible).toBe(false);

    const mapStub = /** @type {any} */ ({
      layers,
      getLayerById: (/** @type {string} */ id) => {
        const match = layers[0].layers.find((l) => l.properties.id === id);
        if (!match) return null;
        return {
          getVisible: () => match.visible ?? match.properties.visible,
          getOpacity: () => match.opacity ?? 1,
          get: (/** @type {string} */ k) => match.properties[k],
        };
      },
    });

    const delta = computeMapLayersDelta(
      mapStub,
      {
        "coll;:;0": { vminmax: "10,80", rescale: "10,80" },
      },
      baselineConfig,
    );

    expect(delta).toEqual({
      "coll;:;0": {
        visible: false,
        opacity: 0.4,
        config: { vminmax: "10,80" },
      },
    });
  });
});
