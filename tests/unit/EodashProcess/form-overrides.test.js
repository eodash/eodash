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
