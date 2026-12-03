import "@eox/jsonform";
import { afterEach, expect, test } from "vitest";
import { applyFormOverrides } from "^/EodashProcess/methods/form-overrides";

/** @param {import("json-schema").JSONSchema7} schema */
async function renderForm(schema) {
  const form = document.createElement("eox-jsonform");
  const ready = new Promise((resolve) =>
    form.addEventListener("ready", resolve, { once: true }),
  );
  form.schema = schema;
  document.body.append(form);
  await ready;
  return form;
}

afterEach(() =>
  document.querySelectorAll("eox-jsonform").forEach((form) => form.remove()),
);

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
  async (combinator) => {
    const schema = {
      [combinator]: [alternative("radius"), alternative("width")],
    };
    expect(applyFormOverrides(schema, { width: 20, stale: true })).toEqual({
      width: 20,
    });

    const form = await renderForm(schema);
    expect(form.editor.getValue()).toEqual({ width: 20, mode: "width" });
    expect(form.editor.validate()).toEqual([]);
  },
);

test("restores root allOf and nested branch fields while keeping unrelated defaults", async () => {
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

  const form = await renderForm(schema);
  expect(form.editor.getValue()).toEqual({
    enabled: false,
    threshold: 1,
    settings: { width: 20, mode: "width" },
  });
  expect(form.editor.validate()).toEqual([]);
});

test("ignores mistyped, invalid enum, and unknown overrides without discarding valid fields", async () => {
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

  const form = await renderForm(schema);
  expect(form.editor.getValue()).toEqual({
    threshold: 10,
    mode: "radius",
    settings: { enabled: false, samples: [1] },
  });
  expect(form.editor.validate()).toEqual([]);
});

test("checks spatial field shapes without rounding valid coordinates", () => {
  /** @type {import("json-schema").JSONSchema7} */
  const schema = {
    properties: {
      extent: { format: "bounding-box" },
      point: { format: "point" },
    },
  };
  const extent = [2.123456789031, 3.987654321445, 5, 6];
  expect(applyFormOverrides(schema, { extent, point: ["1", "2"] })).toEqual({
    extent,
  });
});
