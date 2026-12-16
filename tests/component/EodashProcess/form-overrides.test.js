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
  "mounts eox-jsonform on the restored %s branch with valid defaults",
  async (combinator) => {
    const schema = {
      [combinator]: [alternative("radius"), alternative("width")],
    };
    applyFormOverrides(schema, { width: 20, stale: true });

    const form = await renderForm(schema);
    expect(form.editor.getValue()).toEqual({ width: 20, mode: "width" });
    expect(form.editor.validate()).toEqual([]);
  },
);

test("mounts eox-jsonform with restored root allOf and nested branch fields", async () => {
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
  applyFormOverrides(schema, {
    enabled: false,
    settings: { width: 20, stale: true },
  });

  const form = await renderForm(schema);
  expect(form.editor.getValue()).toEqual({
    enabled: false,
    threshold: 1,
    settings: { width: 20, mode: "width" },
  });
  expect(form.editor.validate()).toEqual([]);
});

test("hydrates compare geometry without fitting a synced eox-map view", async () => {
  await import("@eox/map");
  await import("@eox/drawtools");

  const main = /** @type {import("@eox/map").EOxMap} */ (
    document.createElement("eox-map")
  );
  main.id = "main";
  main.style.cssText = "width: 400px; height: 300px;";
  main.layers = [{ type: "Tile", source: { type: "OSM" } }];

  const compare = /** @type {import("@eox/map").EOxMap} */ (
    document.createElement("eox-map")
  );
  compare.id = "compare";
  compare.style.cssText = "width: 400px; height: 300px;";
  compare.layers = [{ type: "Tile", source: { type: "OSM" } }];

  document.body.append(main, compare);
  try {
    await expect.poll(() => !!main.map && !!compare.map).toBe(true);
    compare.sync = "#main";
    await expect.poll(() => compare.map.getView()).toBe(main.map.getView());

    const center = [1000000, -1000000];
    main.map.getView().setCenter(center);
    main.map.getView().setZoom(5);

    const form = await renderForm({
      type: "object",
      properties: {
        area: {
          type: "array",
          format: "bounding-box",
          default: [0, 0, 10, 10],
          options: { drawtools: { for: "eox-map#compare" } },
        },
      },
    });

    await expect
      .poll(() => {
        const drawtools =
          /** @type {import("@eox/drawtools").EOxDrawTools | null | undefined} */ (
            form.shadowRoot?.querySelector("eox-drawtools")
          );
        return drawtools?.drawLayer?.getSource()?.getFeatures().length;
      })
      .toBe(1);
    expect(main.map.getView().getCenter()).toEqual(center);
    expect(main.map.getView().getZoom()).toBe(5);
  } finally {
    compare.remove();
    main.remove();
  }
});
