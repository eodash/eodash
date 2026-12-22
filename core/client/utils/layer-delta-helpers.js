import {
  getFlatLayers,
  resolveDefaultLayerDatetime,
  resolveDefaultLayerOpacity,
  resolveDefaultLayerVisible,
  toShortLayerKey,
} from "./layer-state-helpers";
import { diffFormValues } from "./form-state-helpers";
import { collectWatchedTemplateKeys } from "./schema-helpers";

/**
 * Computes layer control property deltas for a map compared to default values.
 * Only records properties that differ from defaults:
 * - visible: boolean if not default
 * - opacity: number if not default (usually 1)
 * - datetime: string if different from layer's default step
 * - config: Record<string, unknown> (form values for layerConfig, diffed against baselines)
 *
 * @param {import("@eox/map").EOxMap | null} mapElement
 * @param {Record<string, Record<string, unknown>>} [layerFormValues={}]
 * @param {Record<string, Record<string, unknown>>} [baselineDefaults={}]
 * @returns {import("./layer-state-helpers").LayerOverrides}
 */
export function computeMapLayersDelta(
  mapElement,
  layerFormValues = {},
  baselineDefaults = {},
) {
  /** @type {import("./layer-state-helpers").LayerOverrides} */
  const delta = Object.create(null);
  if (!mapElement?.layers) {
    return delta;
  }

  const layers = getFlatLayers(mapElement.layers);
  for (const layerDef of layers) {
    const id = layerDef?.properties?.id;
    if (!id) continue;
    const shortKey = toShortLayerKey(id);

    /** @type {import("./layer-state-helpers").LayerOverride} */
    const layerEntry = {};

    const olLayer = mapElement.getLayerById?.(id);

    // 1. Visibility: compare with recorded defaultVisible or resolved default
    const currentVisible =
      olLayer?.getVisible?.() ??
      layerDef.visible ??
      layerDef.properties?.visible;
    const defaultVisible =
      layerDef.properties?.defaultVisible ??
      resolveDefaultLayerVisible(layerDef);
    if (currentVisible !== undefined && currentVisible !== defaultVisible) {
      layerEntry.visible = currentVisible;
    }
    if (layerDef.type === "Group") {
      if (layerEntry.visible !== undefined) delta[shortKey] = layerEntry;
      continue;
    }

    // 2. Opacity: compare with recorded defaultOpacity or resolved default
    const opacity = olLayer?.getOpacity?.() ?? layerDef.opacity;
    const defaultOpacity =
      layerDef.properties?.defaultOpacity ??
      resolveDefaultLayerOpacity(layerDef);
    if (
      opacity !== undefined &&
      opacity !== null &&
      Math.abs(opacity - defaultOpacity) > 0.01
    ) {
      layerEntry.opacity = Number(opacity.toFixed(2));
    }

    // 3. Datetime: compare currentStep with recorded defaultDatetime, OL slice defaults, or resolved default
    const olLayerDatetime = olLayer?.get?.("layerDatetime");
    const currentStep =
      olLayerDatetime?.currentStep ??
      layerDef.properties?.layerDatetime?.currentStep;
    const olDefaultDatetime =
      Array.isArray(olLayerDatetime?.controlValues) &&
      olLayerDatetime.controlValues.length > 0
        ? olLayerDatetime.sliceMap
          ? olLayerDatetime.controlValues[0]
          : olLayerDatetime.controlValues[
              olLayerDatetime.controlValues.length - 1
            ]
        : undefined;
    const wasGeoZarrRestored =
      typeof layerDef.properties?._restoredGeoZarrDatetime === "string";
    const defaultDatetime =
      layerDef.properties?.defaultDatetime ??
      olDefaultDatetime ??
      (wasGeoZarrRestored ? undefined : resolveDefaultLayerDatetime(layerDef));
    if (
      defaultDatetime &&
      layerDef.properties &&
      layerDef.properties.defaultDatetime === undefined
    ) {
      layerDef.properties.defaultDatetime = defaultDatetime;
    }
    if (
      currentStep &&
      ((defaultDatetime && currentStep !== defaultDatetime) ||
        (!defaultDatetime &&
          wasGeoZarrRestored &&
          currentStep === layerDef.properties?._restoredGeoZarrDatetime))
    ) {
      layerEntry.datetime = currentStep;
    }

    // 4. Config: diff against baseline defaults and strip watched template properties
    const rawConfig = layerFormValues[shortKey];
    const baseConfig = baselineDefaults[shortKey] ?? {};

    const schema = layerDef.properties?.layerConfig?.schema;
    if (
      schema?.options?.persist_state !== false &&
      rawConfig &&
      Object.keys(rawConfig).length > 0
    ) {
      // Exclude template-derived properties defined anywhere in the schema (including oneOf / $ref)
      const configVal = { ...rawConfig };
      const cleanBase = { ...baseConfig };
      for (const key of collectWatchedTemplateKeys(schema)) {
        delete configVal[key];
        delete cleanBase[key];
      }

      const diff = diffFormValues(configVal, cleanBase);
      if (diff && Object.keys(diff).length > 0) {
        layerEntry.config = diff;
      }
    }

    if (Object.keys(layerEntry).length > 0) {
      delta[shortKey] = layerEntry;
    }
  }

  return delta;
}

/**
 * Recomputes and stores `panel.overrides` for a rendered map side unless resetting.
 *
 * @param {import("@eox/map").EOxMap | null | undefined} mapElement
 * @param {import("./layer-state-helpers").LayerPanelSide} panel
 */
export function syncMapLayersDelta(mapElement, panel) {
  if (!mapElement?.layers?.length || panel.resetting.value) return;
  const delta = computeMapLayersDelta(
    mapElement,
    panel.values.value,
    panel.baseline.value,
  );
  panel.overrides.value = Object.keys(delta).length ? delta : null;
}
