import { expect, test } from "vitest";
import { applyFormOverrides } from "^/EodashProcess/methods/form-overrides";

/** @param {string} name */
const alternative = (name) =>
  /** @type {const} */ ({
    type: "object",
    additionalProperties: false,
    required: [name, "mode"],
    properties: {
      [name]: { type: "number", default: 10 },
      mode: { type: "string", enum: [name], default: name },
    },
  });

test.each(["oneOf", "anyOf"])(
  "restores a field defined only in the second root %s branch",
  (combinator) => {
    /** @type {import("json-schema").JSONSchema7} */
    const schema = {
      [combinator]: [alternative("radius"), alternative("width")],
    };
    expect(applyFormOverrides(schema, { width: 20, stale: true })).toEqual({
      width: 20,
    });
    expect(schema.default).toEqual({ width: 20, mode: "width" });
  },
);

test("restores root allOf and nested branch fields while keeping unrelated defaults", () => {
  /** @type {import("json-schema").JSONSchema7} */
  const schema = {
    type: "object",
    default: { threshold: 1 },
    allOf: [{ properties: { enabled: { type: "boolean", default: true } } }],
    properties: {
      threshold: { type: "number", default: 10 },
      settings: { oneOf: [alternative("radius"), alternative("width")] },
    },
  };
  expect(
    applyFormOverrides(schema, {
      enabled: false,
      settings: { width: 20, stale: true },
    }),
  ).toEqual({
    enabled: false,
    settings: { width: 20 },
  });
  expect(schema.default).toEqual({
    enabled: false,
    threshold: 1,
    settings: { width: 20, mode: "width" },
  });
});

test("ignores mistyped, invalid enum, and unknown overrides without discarding valid fields", () => {
  /** @type {import("json-schema").JSONSchema7} */
  const schema = {
    type: "object",
    properties: {
      threshold: { type: "number", default: 10 },
      mode: { type: "string", enum: ["radius", "width"], default: "radius" },
      settings: {
        type: "object",
        properties: {
          enabled: { type: "boolean", default: true },
          samples: { type: "array", items: { type: "integer" }, default: [1] },
        },
      },
    },
  };
  expect(
    applyFormOverrides(schema, {
      threshold: "22",
      mode: "typo",
      stale: true,
      settings: { enabled: false, samples: [1.5], injected: "no" },
    }),
  ).toEqual({ settings: { enabled: false } });
  expect(schema.default).toEqual({
    settings: { enabled: false },
  });
});

test("checks spatial field shapes without rounding valid coordinates or recursing into spatial objects", () => {
  /** @type {import("json-schema").JSONSchema7} */
  const schema = {
    properties: {
      extent: { format: "bounding-box" },
      point: { format: "point" },
      poly: { type: "object", format: "polygon", properties: {} },
    },
  };
  const extent = [2.123456789031, 3.987654321445, 5, 6];
  const poly = {
    type: "Feature",
    properties: {},
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
        ],
      ],
    },
  };
  expect(
    applyFormOverrides(schema, { extent, point: ["1", "2"], poly }),
  ).toEqual({
    extent,
    poly,
  });
});

test("deep-merges partial nested object overrides with existing nested defaults and resolves local $ref", () => {
  /** @type {import("json-schema").JSONSchema7} */
  const schema = {
    type: "object",
    definitions: {
      windowDef: {
        type: "object",
        properties: {
          min: { type: "number", default: 5 },
          max: { type: "number", default: 50 },
        },
      },
    },
    default: {
      config: { alpha: 1, beta: 2 },
    },
    properties: {
      config: {
        type: "object",
        default: { alpha: 1, beta: 2 },
        properties: {
          alpha: { type: "number", default: 1 },
          beta: { type: "number", default: 2 },
        },
      },
      window: { $ref: "#/definitions/windowDef" },
    },
  };

  expect(
    applyFormOverrides(schema, {
      config: { beta: 9 },
      window: { max: 99 },
    }),
  ).toEqual({
    config: { beta: 9 },
    window: { max: 99 },
  });
  expect(schema.default).toEqual({
    config: { alpha: 1, beta: 9 },
    window: { max: 99 },
  });
  const windowProp = /** @type {import("json-schema").JSONSchema7} */ (
    schema.properties?.window
  );
  expect(windowProp?.properties?.min).toMatchObject({ default: 5 });
});
