import {
  getFlatLayers,
  resolveDefaultLayerDatetime,
  resolveDefaultLayerOpacity,
  resolveDefaultLayerVisible,
  toShortLayerKey,
} from "./layer-state-helpers";
import { diffFormValues } from "./process-state-helpers";

/**
 * Computes layer control property deltas for a map compared to default values.
 * Only records properties that differ from defaults:
 * - visible: boolean if not default
 * - opacity: number if not default (usually 1)
 * - datetime: string if different from layer's default step
 * - config: Record<string, any> (form values for layerConfig, diffed against baselines)
 *
 * @param {import("@eox/map").EOxMap | null} mapElement
 * @param {Record<string, Record<string, any>>} [layerFormValues={}]
 * @param {Record<string, Record<string, any>>} [baselineDefaults={}]
 * @returns {Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }>}
 */
export function computeMapLayersDelta(
  mapElement,
  layerFormValues = {},
  baselineDefaults = {},
) {
  /** @type {Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }>} */
  const delta = {};
  if (!mapElement?.layers) {
    return delta;
  }

  const layers = getFlatLayers(mapElement.layers);
  for (const layerDef of layers) {
    const id = layerDef?.properties?.id;
    if (!id) continue;
    const shortKey = toShortLayerKey(id);

    /** @type {{ visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }} */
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

    // 3. Datetime: compare currentStep with recorded defaultDatetime or resolved default
    const olLayerDatetime = olLayer?.get?.("layerDatetime");
    const currentStep =
      olLayerDatetime?.currentStep ??
      layerDef.properties?.layerDatetime?.currentStep;
    const defaultDatetime =
      layerDef.properties?.defaultDatetime ??
      resolveDefaultLayerDatetime(layerDef);
    if (currentStep && defaultDatetime && currentStep !== defaultDatetime) {
      layerEntry.datetime = currentStep;
    }

    // 4. Config: diff against baseline defaults and strip watched template properties
    const rawConfig = layerFormValues[id] || layerFormValues[shortKey];
    const baseConfig = baselineDefaults[id] || baselineDefaults[shortKey] || {};

    const schema = layerDef.properties?.layerConfig?.schema;
    if (
      schema?.options?.persist_state !== false &&
      rawConfig &&
      Object.keys(rawConfig).length > 0
    ) {
      // Exclude template-derived properties defined on the schema (e.g. rescale from vminmax)
      const schemaProps = schema?.properties ?? {};
      const configVal = { ...rawConfig };
      const cleanBase = { ...baseConfig };
      for (const [key, propDef] of Object.entries(schemaProps)) {
        if (
          propDef &&
          typeof propDef === "object" &&
          "template" in propDef &&
          "watch" in propDef
        ) {
          delete configVal[key];
          delete cleanBase[key];
        }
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
