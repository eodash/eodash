import { describe, expect, test } from "vitest";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { diffFormValues, sanitizeFormValue } from "@/utils/form-state-helpers";
import { extractSchemaDefaults } from "@/utils/schema-helpers";

describe("form-state-helpers", () => {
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

  test("extracts schema defaults from top-level, allOf[0..n], nested combinators, and local $ref", () => {
    const schema = {
      type: "object",
      definitions: {
        sharedRange: {
          type: "object",
          properties: {
            min: { type: "number", default: 0 },
            max: { type: "number", default: 0.5 },
          },
        },
      },
      properties: {
        a: { type: "number", default: 3 },
        b: { type: "string" },
        range: { $ref: "#/definitions/sharedRange" },
        nestedMode: {
          oneOf: [
            { properties: { kind: { type: "string", default: "alpha" } } },
            { properties: { kind: { type: "string", default: "beta" } } },
          ],
        },
      },
      allOf: [
        { properties: { firstAll: { type: "boolean", default: true } } },
        { properties: { secondAll: { type: "number", default: 42 } } },
      ],
      oneOf: [
        {
          properties: {
            c: { type: "string", default: "first" },
          },
        },
      ],
    };
    expect(extractSchemaDefaults(schema)).toEqual({
      a: 3,
      c: "first",
      firstAll: true,
      secondAll: 42,
      range: { min: 0, max: 0.5 },
      nestedMode: { kind: "alpha" },
    });
  });

  test("serializes native OL features with properties and geometry", () => {
    const feature = new Feature({
      id: "feat-1",
      cluster_id: "7",
      _internal: true,
      geometry: new Point([16.37, 48.21]),
    });
    feature.setId("feat-1");

    expect(sanitizeFormValue(feature)).toEqual({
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
