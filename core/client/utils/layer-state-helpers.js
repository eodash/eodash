import {
  LAYER_ID_SEPARATOR,
  getLayerCollectionPrefix,
  restoreLayerConfigValue,
} from "@eodash/stac/helpers";
import { extractSchemaDefaults } from "./process-state-helpers";

/** @typedef {import("@eox/map").EoxLayer} EoxLayer */
/** @typedef {{ visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, unknown> }} LayerOverride */
/** @typedef {Record<string, LayerOverride>} LayerOverrides */

/**
 * Returns a shortened, stable identifier for a layer ID by omitting transient itemId and projection parts:
 * - 4-part: collection;:;item;:;link;:;proj -> collection;:;link
 * - 3-part: collection;:;item;:;link -> collection;:;link
 * - 2-part:
 *   - collection;:;mosaic -> collection;:;mosaic
 *   - link;:;proj -> link (for base layers/overlays)
 * - 1-part: returned as-is
 *
 * @param {string} layerId
 * @returns {string}
 */
export function toShortLayerKey(layerId) {
  if (!layerId || typeof layerId !== "string") {
    return "";
  }
  const parts = layerId.split(LAYER_ID_SEPARATOR);
  if (parts.length >= 3) {
    // [collection, item, link, ...] -> collection;:;link
    return `${parts[0]}${LAYER_ID_SEPARATOR}${parts[2]}`;
  }
  if (parts.length === 2) {
    if (parts[1] === "mosaic") {
      return layerId;
    }
    // [link, proj] -> link
    return parts[0];
  }
  return layerId;
}

/**
 * Flattens an array of layers, walking groups recursively.
 *
 * @param {EoxLayer[]} layers
 * @returns {EoxLayer[]}
 */
export function getFlatLayers(layers) {
  if (!Array.isArray(layers)) return [];
  const result = [];
  for (const layer of layers) {
    result.push(layer);
    if (layer.type === "Group") {
      result.push(...getFlatLayers(layer.layers));
    }
  }
  return result;
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isRecord = (value) =>
  !!value && typeof value === "object" && !Array.isArray(value);

/**
 * Keep only well-formed visualization overrides. Layer keys are matched exactly
 * against the current map's stable layer keys when the layers are built.
 * @param {unknown} decoded
 * @returns {LayerOverrides | null}
 */
export function readLayerOverrides(decoded) {
  if (!isRecord(decoded)) return null;
  /** @type {LayerOverrides} */
  const overrides = Object.create(null);
  for (const [key, entry] of Object.entries(decoded)) {
    if (!key || !isRecord(entry)) continue;
    const { visible, opacity, datetime, config } = entry;
    /** @type {LayerOverride} */
    const override = {};
    if (typeof visible === "boolean") override.visible = visible;
    if (typeof opacity === "number" && opacity >= 0 && opacity <= 1) {
      override.opacity = opacity;
    }
    if (typeof datetime === "string" && Number.isFinite(Date.parse(datetime))) {
      override.datetime = datetime;
    }
    if (isRecord(config) && Object.keys(config).length)
      override.config = config;
    if (Object.keys(override).length) overrides[key] = override;
  }
  return Object.keys(overrides).length ? overrides : null;
}

/**
 * Keep the original time baseline on layers replaced by a per-layer time change
 * and optionally auto-expand their layer control items.
 * @param {EoxLayer[]} layers
 * @param {string} layerId
 * @param {string | undefined} defaultDatetime
 * @param {boolean} [expandControls=false]
 */
export function retainLayerDatetimeBaseline(
  layers,
  layerId,
  defaultDatetime,
  expandControls = false,
) {
  const prefix = getLayerCollectionPrefix(layerId);
  if (!prefix) return;
  for (const layer of getFlatLayers(layers)) {
    if (
      layer.properties &&
      getLayerCollectionPrefix(layer.properties.id) === prefix
    ) {
      if (defaultDatetime !== undefined) {
        layer.properties.defaultDatetime = defaultDatetime;
      }
      if (expandControls) {
        layer.properties.layerControlExpand = true;
        layer.properties.layerControlToolsExpand = true;
      }
    }
  }
}

/**
 * Resolves the effective default visibility of a built layer definition before overrides.
 *
 * @param {EoxLayer} layerDef
 * @returns {boolean}
 */
export function resolveDefaultLayerVisible(layerDef) {
  if (typeof layerDef?.visible === "boolean") {
    return layerDef.visible;
  }
  if (typeof layerDef?.properties?.visible === "boolean") {
    return layerDef.properties.visible;
  }
  if (Array.isArray(layerDef?.properties?.roles)) {
    if (
      layerDef.properties.roles.includes("invisible") ||
      layerDef.properties.roles.includes("disable")
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Resolves the effective default opacity of a built layer definition before overrides.
 *
 * @param {EoxLayer} layerDef
 * @returns {number}
 */
export function resolveDefaultLayerOpacity(layerDef) {
  if (
    typeof layerDef?.opacity === "number" &&
    Number.isFinite(layerDef.opacity)
  ) {
    return layerDef.opacity;
  }
  if (
    typeof layerDef?.properties?.opacity === "number" &&
    Number.isFinite(layerDef.properties.opacity)
  ) {
    return layerDef.properties.opacity;
  }
  return 1;
}

/**
 * Resolves the effective default datetime step of a built layer definition before overrides.
 *
 * @param {EoxLayer | undefined} layerDef
 * @returns {string | undefined}
 */
export function resolveDefaultLayerDatetime(layerDef) {
  const layerDatetime = layerDef?.properties?.layerDatetime;
  if (!layerDatetime || typeof layerDatetime !== "object") {
    return undefined;
  }
  if (typeof layerDatetime.currentStep === "string") {
    return layerDatetime.currentStep;
  }
  if (
    Array.isArray(layerDatetime.controlValues) &&
    layerDatetime.controlValues.length > 0
  ) {
    return layerDatetime.controlValues[layerDatetime.controlValues.length - 1];
  }
  return undefined;
}

/**
 * Records effective baseline defaults on each built layer's properties (`defaultVisible`,
 * `defaultOpacity`, `defaultDatetime`) if not already recorded, and populates schema defaults
 * in `baselineConfigDefaults` when missing.
 *
 * @param {EoxLayer[]} layers
 * @param {Record<string, Record<string, unknown>>} [baselineConfigDefaults]
 * @param {Record<string, string>} [baselineDatetimes]
 */
export function recordLayerBaselines(
  layers,
  baselineConfigDefaults,
  baselineDatetimes,
) {
  const flatLayers = getFlatLayers(layers);
  for (const layer of flatLayers) {
    if (!layer.properties?.id) continue;
    const id = layer.properties.id;
    const shortKey = toShortLayerKey(id);

    if (layer.properties.defaultVisible === undefined) {
      layer.properties.defaultVisible = resolveDefaultLayerVisible(layer);
    }
    if (layer.properties.defaultOpacity === undefined) {
      layer.properties.defaultOpacity = resolveDefaultLayerOpacity(layer);
    }
    if (layer.properties.defaultDatetime === undefined) {
      const defaultDt =
        baselineDatetimes?.[shortKey] ?? resolveDefaultLayerDatetime(layer);
      if (defaultDt !== undefined) {
        layer.properties.defaultDatetime = defaultDt;
        if (baselineDatetimes && !baselineDatetimes[shortKey]) {
          baselineDatetimes[shortKey] = defaultDt;
        }
      }
    } else if (baselineDatetimes && !baselineDatetimes[shortKey]) {
      baselineDatetimes[shortKey] = layer.properties.defaultDatetime;
    }

    if (baselineConfigDefaults) {
      const schema = layer.properties?.layerConfig?.schema;
      if (schema && !baselineConfigDefaults[shortKey]) {
        const schemaDefaults = extractSchemaDefaults(schema);
        baselineConfigDefaults[shortKey] = schemaDefaults;
      }
    }
  }
}

/**
 * Applies restored state to layers matching the restored state map.
 * Captures baseline defaults before mutating the layer definitions.
 *
 * @param {EoxLayer[]} layers
 * @param {LayerOverrides | null} restoredState
 * @param {Record<string, Record<string, unknown>>} [baselineConfigDefaults]
 * @param {Record<string, Record<string, unknown>>} [formValues]
 * @param {Record<string, string>} [baselineDatetimes]
 * @returns {boolean} true if any layer was modified
 */
export function applyRestoredLayerProperties(
  layers,
  restoredState,
  baselineConfigDefaults,
  formValues,
  baselineDatetimes,
) {
  if (!Array.isArray(layers)) {
    return false;
  }

  recordLayerBaselines(layers, baselineConfigDefaults, baselineDatetimes);

  if (!restoredState || !Object.keys(restoredState).length) {
    return false;
  }

  let modified = false;
  const flatLayers = getFlatLayers(layers);

  for (const layer of flatLayers) {
    if (!layer.properties?.id) continue;
    const key = toShortLayerKey(layer.properties.id);
    if (!Object.hasOwn(restoredState, key)) continue;
    const override = restoredState[key];
    if (!override || typeof override !== "object") continue;

    if (typeof override.visible === "boolean") {
      layer.properties.visible = override.visible;
      layer.visible = override.visible;
      modified = true;
    }
    if (layer.type === "Group") continue;

    if (formValues && override.config && typeof override.config === "object") {
      const active = formValues[key];
      const values = active ?? {
        ...baselineConfigDefaults?.[key],
        ...override.config,
      };
      if (restoreLayerConfigValue(layer, values)) {
        formValues[key] = values;
        modified = true;
      }
    }

    if (
      typeof override.opacity === "number" &&
      override.opacity >= 0 &&
      override.opacity <= 1
    ) {
      layer.properties.opacity = override.opacity;
      layer.opacity = override.opacity;
      modified = true;
    }

    if (typeof override.datetime === "string") {
      if (layer.properties?.layerDatetime) {
        layer.properties.layerDatetime.currentStep = override.datetime;
        modified = true;
      } else if ("source" in layer && layer.source?.type === "GeoZarr") {
        layer.properties.layerDatetime = { currentStep: override.datetime };
        modified = true;
      }
    }
  }
  return modified;
}
