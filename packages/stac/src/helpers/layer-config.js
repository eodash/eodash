import log from "loglevel";
import mustache from "mustache";
import { isGeoZarrLayer } from "./layers.js";
import {
  evaluateTemplateProperties,
  flattenFormValues,
  getBandsProperty,
  openPersistedBranch,
  resolveLocalRef,
  seedSchemaDefaults,
} from "./layer-schema.js";
import {
  applyValuesToUrl,
  extractUrlKeys,
  extractDefaultUrlKeys,
} from "./url.js";

export { flattenFormValues, getBandsProperty, resolveLocalRef };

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
