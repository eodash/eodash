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

/**
 * Counts data layers per collection for unambiguous collection-level overrides.
 * Groups, base layers and overlays do not identify a data collection.
 * @param {EoxLayer[]} flatLayers
 */
export function countCollectionLayers(flatLayers) {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const layer of flatLayers) {
    const id = layer.properties?.id;
    const group = layer.properties?.group;
    if (
      layer.type === "Group" ||
      !id?.includes(LAYER_ID_SEPARATOR) ||
      group === "baselayer" ||
      group === "overlay"
    )
      continue;
    const prefix = getLayerCollectionPrefix(id);
    if (prefix) counts.set(prefix, (counts.get(prefix) ?? 0) + 1);
  }
  return counts;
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
 */
export function recordLayerBaselines(layers, baselineConfigDefaults) {
  const flatLayers = getFlatLayers(layers);
  for (const layer of flatLayers) {
    if (!layer.properties?.id) continue;
    const id = layer.properties.id;

    if (layer.properties.defaultVisible === undefined) {
      layer.properties.defaultVisible = resolveDefaultLayerVisible(layer);
    }
    if (layer.properties.defaultOpacity === undefined) {
      layer.properties.defaultOpacity = resolveDefaultLayerOpacity(layer);
    }
    if (layer.properties.defaultDatetime === undefined) {
      const defaultDt = resolveDefaultLayerDatetime(layer);
      if (defaultDt !== undefined) {
        layer.properties.defaultDatetime = defaultDt;
      }
    }

    if (baselineConfigDefaults) {
      const shortKey = toShortLayerKey(id);
      const schema = layer.properties?.layerConfig?.schema;
      if (schema && !baselineConfigDefaults[shortKey]) {
        const schemaDefaults = extractSchemaDefaults(schema);
        baselineConfigDefaults[shortKey] = schemaDefaults;
        baselineConfigDefaults[id] = schemaDefaults;
      }
    }
  }
}

/**
 * Finds the matching override entry in `restoredState` for a given layer without colliding
 * across sibling assets/links of the same collection.
 * Falls back to collection prefix only when `restoredState` has an exact single-part collection key
 * and there are no other layers from that same collection.
 *
 * @param {string} id
 * @param {LayerOverrides} restoredState
 * @param {Map<string, number>} collectionLayerCounts
 */
export function findRestoredLayerEntry(
  id,
  restoredState,
  collectionLayerCounts,
) {
  const shortKey = toShortLayerKey(id);
  if (restoredState[shortKey]) {
    return restoredState[shortKey];
  }
  if (restoredState[id]) {
    return restoredState[id];
  }
  const prefix = getLayerCollectionPrefix(id);
  if (
    prefix &&
    restoredState[prefix] &&
    (collectionLayerCounts.get(prefix) ?? 0) <= 1
  ) {
    return restoredState[prefix];
  }
  const parts = id.split(LAYER_ID_SEPARATOR);
  const linkPart = parts.length >= 3 ? parts[2] : parts[0];
  if (linkPart && restoredState[linkPart]) {
    return restoredState[linkPart];
  }
  return undefined;
}

/**
 * Applies restored state to layers matching the restored state map.
 * Captures baseline defaults before mutating the layer definitions.
 *
 * @param {EoxLayer[]} layers
 * @param {LayerOverrides | null} restoredState
 * @param {Record<string, Record<string, unknown>>} [baselineConfigDefaults]
 * @param {Record<string, Record<string, unknown>>} [formValues]
 * @returns {boolean} true if any layer was modified
 */
export function applyRestoredLayerProperties(
  layers,
  restoredState,
  baselineConfigDefaults,
  formValues,
) {
  if (!Array.isArray(layers)) {
    return false;
  }

  recordLayerBaselines(layers, baselineConfigDefaults);

  if (!restoredState || !Object.keys(restoredState).length) {
    return false;
  }

  let modified = false;
  const flatLayers = getFlatLayers(layers);

  const collectionCounts = countCollectionLayers(flatLayers);

  for (const layer of flatLayers) {
    if (!layer.properties?.id) continue;
    const id = layer.properties.id;

    const override = findRestoredLayerEntry(
      id,
      restoredState,
      collectionCounts,
    );
    if (!override || typeof override !== "object") continue;

    if (typeof override.visible === "boolean") {
      layer.properties.visible = override.visible;
      layer.visible = override.visible;
      modified = true;
    }
    if (layer.type === "Group") continue;

    if (formValues && override.config && typeof override.config === "object") {
      const key = toShortLayerKey(id);
      const active = formValues[id] ?? formValues[key];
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
      Number.isFinite(override.opacity)
    ) {
      layer.properties.opacity = override.opacity;
      layer.opacity = override.opacity;
      modified = true;
    }

    if (
      typeof override.datetime === "string" &&
      layer.properties?.layerDatetime
    ) {
      layer.properties.layerDatetime.currentStep = override.datetime;
      modified = true;
    }
  }
  return modified;
}
