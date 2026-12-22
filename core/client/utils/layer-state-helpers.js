import {
  LAYER_ID_SEPARATOR,
  getLayerCollectionPrefix,
  restoreLayerConfigValue,
} from "@eodash/stac/helpers";
import {
  isPlainRecord,
  mergeMaterializedBaseline,
  sanitizeFormValue,
} from "./form-state-helpers";
import { extractSchemaDefaults } from "./schema-helpers";

/** @typedef {import("@eox/map").EoxLayer} EoxLayer */
/** @typedef {{ visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, unknown> }} LayerOverride */
/** @typedef {Record<string, LayerOverride>} LayerOverrides */
/**
 * @typedef {object} LayerPanelSide
 * @property {import("vue").Ref<LayerOverrides | null>} overrides
 * @property {import("vue").Ref<Record<string, Record<string, unknown>>>} values
 * @property {import("vue").Ref<Record<string, Record<string, unknown>>>} baseline
 * @property {import("vue").Ref<Record<string, string>>} baselineDatetimes
 * @property {Set<string>} initializedEditors
 * @property {import("vue").Ref<boolean>} resetting
 */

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
 * Keep only well-formed visualization overrides. Layer keys are matched exactly
 * against the current map's stable layer keys when the layers are built.
 * @param {unknown} decoded
 * @returns {LayerOverrides | null}
 */
export function readLayerOverrides(decoded) {
  if (!isPlainRecord(decoded)) return null;
  /** @type {LayerOverrides} */
  const overrides = Object.create(null);
  for (const [key, entry] of Object.entries(decoded)) {
    if (!key || !isPlainRecord(entry)) continue;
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
    if (isPlainRecord(config) && Object.keys(config).length)
      override.config = config;
    if (Object.keys(override).length) overrides[key] = override;
  }
  return Object.keys(overrides).length ? overrides : null;
}

/**
 * Returns a copy of `overrides` with all `datetime` keys removed (or `null` when empty).
 *
 * @param {LayerOverrides | null | undefined} overrides
 * @returns {LayerOverrides | null}
 */
export function stripDatetimeFromOverrides(overrides) {
  if (!overrides) return null;
  /** @type {LayerOverrides} */
  const stripped = Object.create(null);
  for (const [key, entry] of Object.entries(overrides)) {
    if (!isPlainRecord(entry)) continue;
    const { datetime: _dropped, ...rest } = entry;
    if (Object.keys(rest).length > 0) {
      stripped[key] = rest;
    }
  }
  return Object.keys(stripped).length > 0 ? stripped : null;
}

/**
 * Keep the original time baseline on layers replaced by a per-layer time change.
 * @param {EoxLayer[]} layers
 * @param {string} layerId
 * @param {string | undefined} defaultDatetime
 */
export function retainLayerDatetimeBaseline(layers, layerId, defaultDatetime) {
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
    }
  }
}

/**
 * Resolves and caches a layer's initial default datetime in `panel.baselineDatetimes`.
 *
 * @param {LayerPanelSide} panel
 * @param {string} shortKey
 * @param {EoxLayer | undefined} [layerDef]
 * @param {{ controlValues?: unknown; sliceMap?: unknown } | undefined} [olLayerDatetime]
 * @returns {string | undefined}
 */
export function ensureLayerBaselineDatetime(
  panel,
  shortKey,
  layerDef,
  olLayerDatetime,
) {
  const existing =
    panel.baselineDatetimes.value[shortKey] ??
    layerDef?.properties?.defaultDatetime;
  if (typeof existing === "string") {
    if (!panel.baselineDatetimes.value[shortKey]) {
      panel.baselineDatetimes.value[shortKey] = existing;
    }
    return existing;
  }
  let resolved = resolveDefaultLayerDatetime(layerDef);
  if (
    resolved === undefined &&
    olLayerDatetime &&
    Array.isArray(olLayerDatetime.controlValues) &&
    olLayerDatetime.controlValues.length > 0
  ) {
    // GeoZarr slice layers default to controlValues[0]; item-backed layers default to the latest step.
    const candidate = olLayerDatetime.sliceMap
      ? olLayerDatetime.controlValues[0]
      : olLayerDatetime.controlValues[olLayerDatetime.controlValues.length - 1];
    if (typeof candidate === "string") {
      resolved = candidate;
    }
  }
  if (resolved !== undefined) {
    panel.baselineDatetimes.value[shortKey] = resolved;
  }
  return resolved;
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
 * in the panel side's baseline map when missing.
 *
 * @param {EoxLayer[]} layers
 * @param {LayerPanelSide} [panel]
 */
export function recordLayerBaselines(layers, panel) {
  const baselineConfigDefaults = panel?.baseline.value;
  const baselineDatetimes = panel?.baselineDatetimes.value;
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
        if (
          Object.keys(schemaDefaults).length === 0 &&
          "source" in layer &&
          layer.source?.type === "GeoZarr" &&
          Array.isArray(layer.source.bands) &&
          typeof layer.source.bands[0] === "string"
        ) {
          schemaDefaults.variable = layer.source.bands[0];
        }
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
 * @param {LayerPanelSide} [panel]
 * @returns {boolean} true if any layer was modified
 */
export function applyRestoredLayerProperties(layers, restoredState, panel) {
  if (!Array.isArray(layers)) {
    return false;
  }

  recordLayerBaselines(layers, panel);

  if (!restoredState || !Object.keys(restoredState).length) {
    return false;
  }

  const baselineConfigDefaults = panel?.baseline.value;
  const formValues = panel?.values.value;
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

    if (override.config && typeof override.config === "object") {
      const active = formValues?.[key];
      const values = active ?? {
        ...(baselineConfigDefaults?.[key] ??
          extractSchemaDefaults(layer.properties?.layerConfig?.schema)),
        ...override.config,
      };
      if (restoreLayerConfigValue(layer, values)) {
        if (formValues) {
          formValues[key] = values;
        }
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
        layer.properties._restoredGeoZarrDatetime = override.datetime;
        modified = true;
      }
    }
  }
  return modified;
}

/**
 * Records a layer-config editor change onto `panel`, capturing materialized JSONEditor
 * defaults once per mounted layer editor while handling autofill GeoZarr band/range baselines.
 *
 * @param {LayerPanelSide} panel
 * @param {string} layerId
 * @param {Record<string, unknown>} jsonformValue
 * @param {{ isAutofillGeoZarr?: boolean }} [options]
 */
export function recordLayerConfigEdit(
  panel,
  layerId,
  jsonformValue,
  options = {},
) {
  if (!layerId) return;
  const shortKey = toShortLayerKey(layerId);
  const { baseline: baselineDefaults, values: formValue } = panel;
  const sanitized = /** @type {Record<string, unknown>} */ (
    sanitizeFormValue(jsonformValue) ?? {}
  );
  const isAutofillGeoZarr = options.isAutofillGeoZarr === true;

  if (!panel.initializedEditors.has(shortKey)) {
    panel.initializedEditors.add(shortKey);
    const seededConfig = panel.overrides.value?.[shortKey]?.config ?? {};
    // When an autofill GeoZarr layer opened on a restored non-default variable,
    // its emitted min/max or minmax belong to that restored band rather than the default band.
    const hasRestoredBand =
      isAutofillGeoZarr &&
      (Object.hasOwn(seededConfig, "variable") ||
        Object.hasOwn(seededConfig, "band") ||
        Object.hasOwn(seededConfig, "bands"));
    const effectiveSeeded = hasRestoredBand
      ? {
          ...seededConfig,
          ...(Object.hasOwn(sanitized, "min") ? { min: sanitized.min } : {}),
          ...(Object.hasOwn(sanitized, "max") ? { max: sanitized.max } : {}),
          ...(Object.hasOwn(sanitized, "minmax")
            ? { minmax: sanitized.minmax }
            : {}),
        }
      : seededConfig;
    baselineDefaults.value[shortKey] = mergeMaterializedBaseline(
      sanitized,
      baselineDefaults.value[shortKey],
      effectiveSeeded,
    );
  } else if (isAutofillGeoZarr) {
    const currentBase = baselineDefaults.value[shortKey];
    const defaultVar = currentBase?.variable;
    const prevVar = formValue.value[shortKey]?.variable;
    // Only backfill the default band's min/max or minmax when transitioning FROM a
    // different band back to `defaultVar` (where EOxElements auto-loads defaultVar's range).
    if (
      typeof defaultVar === "string" &&
      sanitized.variable === defaultVar &&
      typeof prevVar === "string" &&
      prevVar !== defaultVar
    ) {
      /** @type {Record<string, unknown>} */
      const patch = {};
      if (
        currentBase?.min === undefined &&
        typeof sanitized.min === "number" &&
        typeof sanitized.max === "number"
      ) {
        patch.min = sanitized.min;
        patch.max = sanitized.max;
      }
      if (
        currentBase?.minmax === undefined &&
        isPlainRecord(sanitized.minmax)
      ) {
        patch.minmax = sanitized.minmax;
      }
      if (Object.keys(patch).length > 0) {
        baselineDefaults.value[shortKey] = {
          ...currentBase,
          ...patch,
        };
      }
    }
  }

  formValue.value[shortKey] = jsonformValue;
}
