import {
  LAYER_ID_SEPARATOR,
  getLayerCollectionPrefix,
} from "@eodash/stac/helpers";
import { extractSchemaDefaults } from "./process-state-helpers";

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
 * @param {Array<Record<string, any>>} layers
 * @returns {Array<Record<string, any>>}
 */
export function getFlatLayers(layers) {
  if (!Array.isArray(layers)) return [];
  const result = [];
  for (const layer of layers) {
    if (layer?.type === "Group" && Array.isArray(layer.layers)) {
      result.push(...getFlatLayers(layer.layers));
    } else if (layer) {
      result.push(layer);
    }
  }
  return result;
}

/**
 * Resolves the effective default visibility of a built layer definition before overrides.
 *
 * @param {Record<string, any>} layerDef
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
 * @param {Record<string, any>} layerDef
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
 * @param {Record<string, any>} layerDef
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
 * @param {Array<Record<string, any>>} layers
 * @param {Record<string, Record<string, any>>} [baselineConfigDefaults]
 */
export function recordLayerBaselines(layers, baselineConfigDefaults) {
  const flatLayers = getFlatLayers(layers);
  for (const layer of flatLayers) {
    const id = layer?.properties?.id;
    if (!id) continue;
    layer.properties = layer.properties || {};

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
        if (Object.keys(schemaDefaults).length > 0) {
          baselineConfigDefaults[shortKey] = schemaDefaults;
          baselineConfigDefaults[id] = schemaDefaults;
        }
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
 * @param {Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }>} restoredState
 * @param {Map<string, number>} [collectionLayerCounts]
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
    (!collectionLayerCounts || (collectionLayerCounts.get(prefix) ?? 0) <= 1)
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
 * Applies restored state (visible, opacity, datetime) to layers matching the restored state map.
 * Captures baseline defaults before mutating the layer definitions.
 *
 * @param {Array<Record<string, any>>} layers
 * @param {Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }> | null} restoredState
 * @param {Record<string, Record<string, any>>} [baselineConfigDefaults]
 * @returns {boolean} true if any layer was modified
 */
export function applyRestoredLayerProperties(
  layers,
  restoredState,
  baselineConfigDefaults,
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

  /** @type {Map<string, number>} */
  const collectionCounts = new Map();
  for (const layer of flatLayers) {
    const id = layer?.properties?.id;
    const prefix = getLayerCollectionPrefix(id);
    if (
      prefix &&
      id?.includes(LAYER_ID_SEPARATOR) &&
      !["baselayer", "overlay"].includes(layer?.properties?.group)
    ) {
      collectionCounts.set(prefix, (collectionCounts.get(prefix) ?? 0) + 1);
    }
  }

  for (const layer of flatLayers) {
    const id = layer?.properties?.id;
    if (!id) continue;

    const override = findRestoredLayerEntry(
      id,
      restoredState,
      collectionCounts,
    );
    if (!override || typeof override !== "object") continue;

    if (typeof override.visible === "boolean") {
      layer.properties = layer.properties || {};
      layer.properties.visible = override.visible;
      layer.visible = override.visible;
      modified = true;
    }

    if (
      typeof override.opacity === "number" &&
      Number.isFinite(override.opacity)
    ) {
      layer.properties = layer.properties || {};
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
