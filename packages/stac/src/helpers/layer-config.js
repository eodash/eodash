import log from "loglevel";
import mustache from "mustache";
import { isGeoZarrLayer } from "./layers.js";
import {
  applyValuesToUrl,
  extractUrlKeys,
  extractDefaultUrlKeys,
} from "./url.js";

/**
 * Stored layer configuration form values keyed by editor type.
 *
 * @typedef {Partial<Record<"style" | "tileUrl", Record<string, unknown>>>} FormValues
 */

/**
 * Creates layer configuration helpers bound to a collection's persistent form state.
 */
export const createLayerConfigHelpers = () => {
  /** @type {FormValues} */
  const values = {};
  return {
    extractLayerConfig: extractLayerConfig.bind(null, values),
    applyRasterFormValue: applyRasterFormValue.bind(null, values),
    persistLayerConfig: persistLayerConfig.bind(null, values),
    clearLayerConfig: () => {
      delete values.style;
      delete values.tileUrl;
    },
  };
};

const createEmptyJsonform = () => ({
  type: "object",
  title: "",
  properties: {},
});

/**
 * Extracts layerConfig from a style JSON and restores persisted form values.
 *
 * @param {FormValues} state
 * @param {import("../types").EodashStyleJson} [style]
 * @param {Record<string, any>} [rasterJsonform]
 * @param {"style" | "tileUrl"} [layerConfigType]
 * @returns {{ layerConfig: import("../types").EodashLayerConfig | undefined, style: import("../types").EodashStyleJson | undefined }}
 */
function extractLayerConfig(state, style, rasterJsonform, layerConfigType) {
  if (!style && !rasterJsonform) {
    return { layerConfig: undefined, style: undefined };
  }
  if (style) {
    style = { ...style };
  }

  if (style?.variables) {
    // Apply saved style variables
    style.variables = applyStyleVariables(
      state,
      style.variables,
      style.jsonform || rasterJsonform?.jsonform,
    );
  }

  if (rasterJsonform) {
    const jsonform =
      rasterJsonform.jsonform ??
      (rasterJsonform.legend ? createEmptyJsonform() : undefined);
    return {
      layerConfig: jsonform
        ? {
            schema: restorePersistedSchema(jsonform, state, "tileUrl"),
            legend: rasterJsonform.legend,
            type: "tileUrl",
          }
        : undefined,
      style,
    };
  }

  /** @type {import("../types").EodashLayerConfig | undefined} */
  let layerConfig = undefined;

  if (style?.legend && !style?.jsonform) {
    style.jsonform = createEmptyJsonform();
  }

  if (style?.jsonform) {
    // Explicitly set legend only if jsonform is configured
    const type = layerConfigType || "style";
    layerConfig = {
      schema: restorePersistedSchema(style.jsonform, state, type),
      type,
    };
    delete style.jsonform;
    if (style?.legend) {
      layerConfig.legend = style.legend;
      delete style.legend;
    }
  }
  log.debug(
    "extracted layerConfig",
    JSON.parse(JSON.stringify({ layerConfig, style })),
  );

  return { layerConfig, style };
}

/**
 * Deep-clones schema and sets leaf property defaults from persisted values.
 *
 * @param {Record<string, unknown>} schema
 * @param {Record<string, unknown>} values - Flat map of property name to persisted value
 * @param {Record<string, unknown>} [rawCached] - Unflattened cached form value
 * @returns {Record<string, unknown>}
 */
function seedSchemaDefaults(schema, values, rawCached) {
  if (!schema || typeof schema !== "object" || !values) return schema;
  /** @type {Record<string, unknown>} */
  const cloned = JSON.parse(JSON.stringify(schema));
  const isAutofill = cloned.autofill === true;

  /**
   * @param {Record<string, unknown> | undefined} node
   * @param {Set<string>} seenRefs
   */
  const walk = (node, seenRefs) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string" && !seenRefs.has(node.$ref)) {
      walk(
        resolveLocalRef(node.$ref, cloned),
        new Set([...seenRefs, node.$ref]),
      );
    }
    if (node.properties && typeof node.properties === "object") {
      for (const [key, propSchema] of Object.entries(node.properties)) {
        const propRecord =
          propSchema && typeof propSchema === "object"
            ? /** @type {Record<string, unknown>} */ (propSchema)
            : undefined;
        if (key in values && propRecord && propRecord.type !== "object") {
          propRecord.default = JSON.parse(JSON.stringify(values[key]));
        } else {
          walk(propRecord, seenRefs);
        }
      }
    }
    for (const combinator of ["oneOf", "allOf", "anyOf"]) {
      const branches = node[combinator];
      if (Array.isArray(branches)) {
        branches.forEach((branch) => {
          if (branch && typeof branch === "object") {
            walk(/** @type {Record<string, unknown>} */ (branch), seenRefs);
          }
        });
      }
    }
  };
  walk(cloned, new Set());

  if (
    isAutofill &&
    cloned.properties &&
    typeof cloned.properties === "object"
  ) {
    const props = /** @type {Record<string, unknown>} */ (cloned.properties);
    const sourceObj = rawCached ?? values;
    const rawMinMax =
      sourceObj &&
      typeof sourceObj === "object" &&
      sourceObj.minmax &&
      typeof sourceObj.minmax === "object" &&
      !Array.isArray(sourceObj.minmax)
        ? /** @type {Record<string, unknown>} */ (sourceObj.minmax)
        : undefined;
    if (rawMinMax && !("minmax" in props)) {
      /** @type {Record<string, unknown>} */
      const mmProps = {};
      if (typeof rawMinMax.min === "number" && Number.isFinite(rawMinMax.min)) {
        mmProps.min = { type: "number", default: rawMinMax.min };
      }
      if (typeof rawMinMax.max === "number" && Number.isFinite(rawMinMax.max)) {
        mmProps.max = { type: "number", default: rawMinMax.max };
      }
      if (Object.keys(mmProps).length > 0) {
        props.minmax = {
          type: "object",
          title: "Value Range",
          format: "minmax",
          properties: mmProps,
        };
      }
    }
    for (const [key, val] of Object.entries(sourceObj)) {
      if (val === undefined || key in props || key === "minmax") continue;
      if (key === "min" || key === "max") {
        props[key] = {
          type: "number",
          default: JSON.parse(JSON.stringify(val)),
        };
      } else if (typeof val === "string" || typeof val === "number") {
        props[key] = {
          type: typeof val,
          default: val,
        };
      } else if (Array.isArray(val)) {
        props[key] = {
          type: "array",
          default: JSON.parse(JSON.stringify(val)),
        };
      }
    }
  }
  return cloned;
}

/**
 * Resolves a local `$ref` pointer (e.g. `#/definitions/foo`) against `rootSchema`.
 *
 * @param {string} ref
 * @param {Record<string, unknown>} rootSchema
 * @returns {Record<string, unknown> | undefined}
 */
export function resolveLocalRef(ref, rootSchema) {
  if (!ref.startsWith("#/")) return undefined;
  let current = /** @type {unknown} */ (rootSchema);
  for (const rawPart of ref.slice(2).split("/")) {
    const part = rawPart.replace(/~1/g, "/").replace(/~0/g, "~");
    if (current && typeof current === "object" && !Array.isArray(current)) {
      current = /** @type {Record<string, unknown>} */ (current)[part];
    } else if (Array.isArray(current)) {
      current = current[Number(part)];
    } else {
      return undefined;
    }
  }
  return current && typeof current === "object" && !Array.isArray(current)
    ? /** @type {Record<string, unknown>} */ (current)
    : undefined;
}

/**
 * Flattens a nested form value object into a single map keyed by property name.
 *
 * @param {Record<string, unknown>} obj
 * @returns {Record<string, unknown>}
 */
export function flattenFormValues(obj) {
  /** @type {Record<string, unknown>} */
  const result = {};
  for (const key in obj) {
    const val = obj[key];
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(
        result,
        flattenFormValues(/** @type {Record<string, unknown>} */ (val)),
      );
    } else {
      result[key] = val;
    }
  }
  return result;
}

/**
 * @param {FormValues} state
 * @param {"style" | "tileUrl"} type
 * @returns {Record<string, any> | undefined}
 */
function getCachedConfig(state, type) {
  return state[type];
}

/**
 * Persists the current layer configuration form values into state.
 *
 * @param {FormValues} state
 * @param {import("../types").EodashLayerConfig} layerConfig - Layer configuration metadata
 * @param {Record<string, any>} value - Current form value
 */
function persistLayerConfig(state, layerConfig, value) {
  const type = layerConfig?.type;
  if (type !== "style" && type !== "tileUrl") return;
  // Form opted out of persistence
  if (layerConfig.schema?.options?.persist_state === false) return;
  state[type] = value;
}

/**
 * Restores persisted form values onto a rebuilt schema by seeding leaf defaults.
 *
 * @param {Record<string, any>} schema
 * @param {FormValues} state
 * @param {"style" | "tileUrl"} type
 * @returns {Record<string, any>} Seeded schema
 */
function restorePersistedSchema(schema, state, type) {
  // Form opted out of persistence
  if (schema?.options?.persist_state === false) return schema;
  const cached = getCachedConfig(state, type);
  if (!cached || !Object.keys(cached).length) return schema;
  return seedSchemaDefaults(
    openPersistedBranch(schema, cached),
    flattenFormValues(cached),
    cached,
  );
}

/**
 * Seeds one built layer's editor and source without changing the reader cache.
 * @param {import("@eox/map").EoxLayer} layer
 * @param {Record<string, unknown>} values
 * @returns {boolean} Whether the layer accepted the values
 */
export function restoreLayerConfigValue(layer, values) {
  /** @type {(import("../types").EodashLayerConfig & {style?: import("../types").EodashStyleJson}) | undefined} */
  const layerConfig = layer.properties?.layerConfig;
  if (!layerConfig || layerConfig.schema?.options?.persist_state === false) {
    return false;
  }
  const { schema, type } = layerConfig;
  const state = { [type]: values };
  layerConfig.schema = restorePersistedSchema(schema, state, type);
  applyRasterFormValue(state, layer);

  const style = "style" in layer ? layer.style : undefined;
  if (style && typeof style === "object" && "variables" in style) {
    style.variables = applyStyleVariables(state, style.variables, schema) ?? {};
  }
  if (
    layerConfig.style &&
    typeof layerConfig.style === "object" &&
    layerConfig.style.variables
  ) {
    layerConfig.style = {
      ...layerConfig.style,
      variables: applyStyleVariables(
        state,
        layerConfig.style.variables,
        schema,
      ),
    };
  }
  return true;
}

/**
 * Evaluates template properties defined on a schema (using mustache) against current form values,
 * traversing combinators (`allOf`/`oneOf`/`anyOf`) and local `$ref` pointers.
 *
 * @param {Record<string, unknown>} schema
 * @param {Record<string, unknown>} values
 * @returns {Record<string, unknown>}
 */
function evaluateTemplateProperties(schema, values) {
  if (
    !schema ||
    typeof schema !== "object" ||
    !values ||
    typeof values !== "object"
  ) {
    return values;
  }
  /** @type {Record<string, unknown>} */
  const result = { ...values };

  /**
   * @param {Record<string, unknown> | undefined} node
   * @param {Set<string>} seenRefs
   */
  const walk = (node, seenRefs) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string" && !seenRefs.has(node.$ref)) {
      walk(
        resolveLocalRef(node.$ref, schema),
        new Set([...seenRefs, node.$ref]),
      );
    }
    if (node.properties && typeof node.properties === "object") {
      for (const [key, rawPropDef] of Object.entries(node.properties)) {
        const propDef =
          rawPropDef &&
          typeof rawPropDef === "object" &&
          typeof (/** @type {Record<string, unknown>} */ (rawPropDef).$ref) ===
            "string"
            ? resolveLocalRef(
                /** @type {string} */ (
                  /** @type {Record<string, unknown>} */ (rawPropDef).$ref
                ),
                schema,
              )
            : rawPropDef;
        if (
          propDef &&
          typeof propDef === "object" &&
          "template" in propDef &&
          typeof propDef.template === "string" &&
          (result[key] === undefined ||
            result[key] === null ||
            result[key] === "")
        ) {
          try {
            result[key] = mustache.render(propDef.template, values);
          } catch (e) {
            log.warn(
              `[eodash] failed to render schema template for property ${key}:`,
              e,
            );
          }
        }
        walk(
          propDef && typeof propDef === "object"
            ? /** @type {Record<string, unknown>} */ (propDef)
            : undefined,
          seenRefs,
        );
      }
    }
    for (const combinator of ["allOf", "oneOf", "anyOf"]) {
      const branches = node[combinator];
      if (!Array.isArray(branches)) continue;
      if (combinator === "allOf") {
        for (const branch of branches) {
          if (branch && typeof branch === "object") {
            walk(/** @type {Record<string, unknown>} */ (branch), seenRefs);
          }
        }
      } else {
        const opened = openPersistedBranch(node, values, schema);
        const firstBranch = Array.isArray(opened[combinator])
          ? opened[combinator][0]
          : undefined;
        walk(
          firstBranch && typeof firstBranch === "object"
            ? /** @type {Record<string, unknown>} */ (firstBranch)
            : undefined,
          seenRefs,
        );
      }
    }
  };
  walk(schema, new Set());
  return result;
}

/**
 * Applies persisted style variables onto a style configuration.
 *
 * @param {FormValues} state
 * @param {Record<string, string | number>} [variables]
 * @param {Record<string, unknown>} [schema]
 * @returns {Record<string, string | number> | undefined}
 */
function applyStyleVariables(state, variables, schema) {
  const opts =
    schema && typeof schema.options === "object" && schema.options !== null
      ? /** @type {{ persist_state?: boolean }} */ (schema.options)
      : undefined;
  const cached = getCachedConfig(state, "style");
  if (!cached || !variables || opts?.persist_state === false) {
    return variables;
  }
  const rawValues = schema
    ? evaluateTemplateProperties(schema, cached)
    : cached;
  const values = flattenFormValues(rawValues);
  const merged = { ...variables };
  for (const key of Object.keys(merged)) {
    const val = values[key];
    if (typeof val === "string" || typeof val === "number") {
      merged[key] = val;
    }
  }
  return merged;
}

/**
 * Applies persisted form values to a layer's source params, URL, or bands.
 *
 * @param {FormValues} state
 * @param {Record<string, any>} layer - Built layer object
 */
function applyRasterFormValue(state, layer) {
  if (!layer) return;
  const layerConfig = layer.properties?.layerConfig;
  if (!layerConfig) return;

  const type = layerConfig.type;
  if (type !== "style" && type !== "tileUrl") return;
  const cached =
    layerConfig.schema?.options?.persist_state === false
      ? undefined
      : getCachedConfig(state, type);

  if (isGeoZarrLayer(layer) && type === "style") {
    if (!cached) return;
    const values = flattenFormValues(cached);
    const bandsKey = getBandsProperty(layerConfig.schema)?.at(-1);
    const bands =
      values.variable ??
      values.band ??
      (typeof bandsKey === "string" ? values[bandsKey] : undefined) ??
      values.bands;
    if (typeof bands === "string" && bands.trim()) {
      layer.source.bands = [bands];
      layerConfig.band = bands;
      layerConfig.bands = [bands];
    } else if (
      Array.isArray(bands) &&
      bands.length > 0 &&
      bands.every((band) => typeof band === "string" && band.trim())
    ) {
      layer.source.bands = [...bands];
      layerConfig.bands = [...bands];
      layerConfig.band = bands[0];
    }
    if (typeof values.min === "number" && Number.isFinite(values.min)) {
      layerConfig.min = values.min;
    }
    if (typeof values.max === "number" && Number.isFinite(values.max)) {
      layerConfig.max = values.max;
    }
    return;
  }

  const source = layer.source;
  if (!source) return;

  // 1. For Vector or VectorTile layers, extract and apply url_key parameters from the schema
  if (layer.type === "Vector" || layer.type === "VectorTile") {
    const schema = layerConfig.schema;
    if (
      schema &&
      typeof source.url === "string" &&
      !source.url.startsWith("data:")
    ) {
      const value = cached && evaluateTemplateProperties(schema, cached);
      /** @type {Record<string, any>} */
      const queryParamsToInject = {};

      // Start with the schema properties' default values
      Object.assign(queryParamsToInject, extractDefaultUrlKeys(schema));

      // Overwrite with any cached form values
      if (value && Object.keys(value).length > 0) {
        Object.assign(queryParamsToInject, extractUrlKeys(schema, value));
      }

      if (Object.keys(queryParamsToInject).length > 0) {
        source.url = applyValuesToUrl(source.url, queryParamsToInject);
      }
    }
    return;
  }

  // 2. Original raster tileUrl logic
  if (type === "tileUrl") {
    if (!cached || !Object.keys(cached).length) return;
    const value = layerConfig.schema
      ? evaluateTemplateProperties(layerConfig.schema, cached)
      : cached;
    if (source.params) {
      Object.assign(source.params, flattenFormValues(value));
      return;
    }
    if (typeof source.url === "string") {
      source.url = applyValuesToUrl(source.url, value);
    } else if (Array.isArray(source.urls)) {
      source.urls = /** @type {string[]} */ (source.urls).map((u) =>
        applyValuesToUrl(u, value),
      );
    }
  }
}

/**
 * Fetches or extracts the raster form configuration for a STAC object.
 * Supports direct JSON objects, data URIs, and URL strings.
 * Renders placeholders against the provided item context.
 *
 * @param {import("../types").RasterForm|string|undefined} rasterform - The rasterform property from the STAC object.
 * @param {import("../http.js").HttpClient} http
 * @param {import("../types").STACItem} [item] - Item the form is rendered against.
 * @returns {Promise<import("../types").RasterForm|undefined>}
 */
export async function fetchRasterForm(rasterform, http, item) {
  /** @type {import("../types").RasterForm | undefined} */
  let form = undefined;
  if (typeof rasterform === "object" && rasterform) {
    form = /** @type {import("../types").RasterForm} */ (rasterform);
  } else if (typeof rasterform === "string" && rasterform) {
    form = await http.get(rasterform);
  }
  if (!form || !item) {
    return form;
  }
  return renderConfigTemplate(form, item);
}

/**
 * Renders `${...}` placeholders in a JSON config against a view, e.g.
 * `${properties.sat:orbit_state}` against a STAC item. Returns the input
 * unchanged when it holds no placeholders or rendering fails.
 *
 * @template T
 * @param {T} json
 * @param {Record<string, any>} view - lookup context for the placeholders
 * @returns {T}
 */
export function renderConfigTemplate(json, view) {
  if (!json || typeof json !== "object") {
    return json;
  }
  const str = JSON.stringify(json);
  if (!str.includes("${")) {
    return json;
  }
  try {
    return JSON.parse(
      mustache.render(str, view, {}, { tags: ["${", "}"], escape: (v) => v }),
    );
  } catch (e) {
    log.warn("[eodash] failed to render config template:", e);
    return json;
  }
}

/**
 * Locates the first sub-schema matching a specific format by walking properties and combinators.
 * Returns the schema path from the root as an array of keys/indices, or undefined if not found.
 *
 * @param {Record<string, any> | null | undefined} schema
 * @param {string} [format="bands"]
 * @returns {(string | number)[] | undefined}
 */
export function getBandsProperty(schema, format = "bands") {
  if (!schema || typeof schema !== "object") return undefined;
  if (schema.format === format) return [];

  if (schema.properties) {
    for (const key of Object.keys(schema.properties)) {
      const sub = getBandsProperty(schema.properties[key], format);
      if (sub) return ["properties", key, ...sub];
    }
  }

  for (const combinator of ["oneOf", "allOf", "anyOf"]) {
    if (!Array.isArray(schema[combinator])) continue;
    for (let i = 0; i < schema[combinator].length; i++) {
      const sub = getBandsProperty(schema[combinator][i], format);
      if (sub) return [combinator, i, ...sub];
    }
  }

  return undefined;
}

/**
 * Moves the oneOf/anyOf branch covering most of the persisted value's keys to
 * index 0, since json-editor opens the first branch when it rebuilds the form.
 *
 * @param {Record<string, any>} schema
 * @param {Record<string, any>} value
 * @returns {Record<string, any>}
 */
function openPersistedBranch(schema, value, rootSchema = schema) {
  const combinator = ["oneOf", "anyOf"].find((c) => Array.isArray(schema[c]));
  if (!combinator) return schema;
  /** @type {Record<string, any>[]} */
  const branches = schema[combinator];
  // the same fit json-editor uses: most defined properties, then fewest missing
  const fits = branches.map((rawBranch) => {
    const branch =
      typeof rawBranch?.$ref === "string"
        ? (resolveLocalRef(rawBranch.$ref, rootSchema) ?? rawBranch)
        : rawBranch;
    const keys = Object.keys(branch?.properties ?? {});
    const match = keys.filter((key) => value[key] !== undefined).length;
    return { match, extra: keys.length - match };
  });
  const index = fits.reduce(
    (best, fit, i) =>
      fit.match > fits[best].match ||
      (fit.match === fits[best].match && fit.extra < fits[best].extra)
        ? i
        : best,
    0,
  );
  return {
    ...schema,
    [combinator]: [branches[index], ...branches.filter((_, i) => i !== index)],
  };
}
