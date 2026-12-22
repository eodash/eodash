import {
  applyVisibilityRoles,
  getLayerCollectionPrefix,
  getProjectionCode,
} from "@eodash/stac/helpers";
import { assignLayers } from "@/store/actions";
import { useSTAcStore } from "@/store/stac";
import { layerPanelState, layerTimeProperties } from "@/utils/states";
import {
  applyRestoredLayerProperties,
  ensureLayerBaselineDatetime,
  getFlatLayers,
  retainLayerDatetimeBaseline,
  stripDatetimeFromOverrides,
  toShortLayerKey,
} from "@/utils/layer-state-helpers";
import { transformExtent } from "@eox/map";
import {
  ANALYSIS_GROUP,
  CATALOG_GROUP,
  PROCESS_GROUP,
  buildIndicatorLayers,
  formatIndicatorLayersForGlobe,
} from "./layers";

/**
 * Builds the `BuildContext` shared by `buildDataLayers` and per-layer datetime `updateLayers` calls.
 *
 * @param {import("@eox/map").EOxMap | null | undefined} map
 * @param {import("@eodash/stac").BuildContext} [context]
 * @returns {import("@eodash/stac").BuildContext}
 */
export function getDataBuildContext(map, context) {
  const { layerExtent } = useSTAcStore();
  return {
    layerExtent,
    transformExtent,
    // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
    viewProjection: getProjectionCode(map?.OLprojection) || "EPSG:3857",
    ...layerTimeProperties,
    ...context,
  };
}

/**
 * Normalizes data layers after a single-collection `reader.updateLayers` rebuild so they
 * carry the same `layerControlExpand`, `layerControlToolsExpand`, and collection visibility
 * roles as layers built through `buildIndicatorDataLayers`.
 *
 * @param {import("@eox/map").EoxLayer[]} layers - Flat data layers or grouped map layers
 * @param {import("@eodash/stac").STACCollection | null} [stac]
 */
export function normalizeAnalysisLayers(layers, stac) {
  const analysisGroup = layers.find(
    (layer) =>
      layer.type === "Group" && layer.properties?.id === ANALYSIS_GROUP,
  );
  const targets =
    analysisGroup && "layers" in analysisGroup ? analysisGroup.layers : layers;

  for (const layer of targets) {
    if (layer.type === "Group" || !layer.properties) continue;
    if (!layer.properties.layerControlExclusive) {
      layer.properties.layerControlExpand = true;
      layer.properties.layerControlToolsExpand = true;
    }
  }
  applyVisibilityRoles(stac, targets);
}

/**
 * Applies restored layer properties (and per-layer datetime rebuilds) according to the map instance.
 *
 * @param {import("@eox/map").EOxMap | null} map
 * @param {import("@eox/map").EoxLayer[]} layers
 * @param {import("@eodash/stac").Reader[]} [readers]
 * @param {import("@eodash/stac").BuildContext} [context]
 * @param {import("@eodash/stac").STACCollection | null} [stac]
 * @returns {Promise<import("@eodash/stac").Projection[]>}
 */
export async function applyRestoredPropertiesForMap(
  map,
  layers,
  readers = [],
  context,
  stac,
) {
  const isStateful = context?.stateful !== false;
  const side =
    map?.id === "compare" ? layerPanelState.compare : layerPanelState.main;
  const rawOverrides = side.overrides.value;
  const overrides = isStateful
    ? rawOverrides
    : stripDatetimeFromOverrides(rawOverrides);

  /** @type {import("@eodash/stac").Projection[]} */
  const extraProjections = [];

  if (isStateful && overrides && readers.length) {
    const dataContext = getDataBuildContext(map, context);
    const flatBefore = getFlatLayers(layers);

    /** @type {Set<string>} */
    const updatedCollections = new Set();
    for (const layer of flatBefore) {
      if (!layer.properties?.id || layer.type === "Group") continue;
      const id = layer.properties.id;
      const shortKey = toShortLayerKey(id);
      const override = overrides[shortKey];
      const isGeoZarrSource =
        "source" in layer && layer.source?.type === "GeoZarr";
      if (
        !override?.datetime ||
        !layer.properties.layerDatetime ||
        layer.properties.layerDatetime.sliceMap ||
        (isGeoZarrSource && !layer.properties.layerDatetime.controlValues)
      ) {
        continue;
      }
      const defaultDt = ensureLayerBaselineDatetime(side, shortKey, layer);
      if (override.datetime === defaultDt) {
        continue;
      }
      const prefix = getLayerCollectionPrefix(id);
      if (!prefix || updatedCollections.has(prefix)) continue;
      const reader = readers.find((r) => r.stac?.id === prefix);
      if (!reader?.updateLayers) continue;

      updatedCollections.add(prefix);
      if (defaultDt !== undefined) {
        layer.properties.defaultDatetime = defaultDt;
      }

      const { layers: rebuilt, projections } = await reader.updateLayers(
        override.datetime,
        id,
        layers,
        dataContext,
      );
      if (rebuilt?.length) {
        extraProjections.push(...(projections ?? []));
        normalizeAnalysisLayers(rebuilt, stac);
        retainLayerDatetimeBaseline(rebuilt, id, defaultDt);
        layers.splice(0, layers.length, ...rebuilt);
      }
    }
  }

  applyRestoredLayerProperties(
    layers,
    overrides,
    isStateful ? side : undefined,
  );
  return extraProjections;
}

/**
 * Clears reader-cached layer configurations and rebuilds all indicator layers onto `map`
 * from clean defaults while preserving unrelated catalog footprint and process output groups.
 *
 * @param {object} params
 * @param {import("@eox/map").EOxMap} params.map
 * @param {import("@eodash/stac").Reader[]} params.readers
 * @param {import("@eodash/stac").STACCollection} params.stac
 * @param {string | import("@eodash/stac").STACItem} params.timeOrItem
 * @param {import("@/types").LayersEventBusKeys} params.updateEvent
 * @param {() => boolean} [params.isCurrent]
 * @returns {Promise<boolean>} Whether the reset layers were assigned
 */
export async function resetIndicatorLayers({
  map,
  readers,
  stac,
  timeOrItem,
  updateEvent,
  isCurrent = () => true,
}) {
  for (const reader of readers) {
    reader.clearLayerConfig();
  }

  // Restore retained catalog/process groups to their clean default visibility BEFORE
  // `buildIndicatorLayers` reads `CATALOG_GROUP` from `map.layers`.
  const retainedLayers = (map.layers ?? []).filter(
    ({ properties }) =>
      properties?.id === CATALOG_GROUP || properties?.id === PROCESS_GROUP,
  );
  for (const group of retainedLayers) {
    const defaultVis = group.properties?.defaultVisible ?? true;
    group.visible = defaultVis;
    if (group.properties) {
      group.properties.visible = defaultVis;
    }
  }

  const { layers } = await buildIndicatorLayers(map, {
    readers,
    stac,
    timeOrItem,
  });
  if (!isCurrent()) return false;

  const processLayers = retainedLayers.filter(
    ({ properties }) => properties?.id === PROCESS_GROUP,
  );
  const rebuiltLayers = formatIndicatorLayersForGlobe(map, [
    ...layers,
    ...processLayers,
  ]);

  // Assigning `retainedLayers` first forces `@eox/map` to drop and recreate OpenLayers
  // data/base layers whose JSON IDs did not change, clearing mutated runtime style/source state.
  await assignLayers(map, retainedLayers);
  await assignLayers(map, rebuiltLayers, updateEvent);

  const retainedChildIds = new Set(
    retainedLayers
      .filter((group) => group.type === "Group")
      .flatMap((group) =>
        getFlatLayers(group.layers)
          .map((l) => l.properties?.id)
          .filter((id) => id && id !== CATALOG_GROUP && id !== PROCESS_GROUP),
      ),
  );

  for (const layerDef of getFlatLayers(rebuiltLayers)) {
    const id = layerDef?.properties?.id;
    if (!id || retainedChildIds.has(id)) continue;
    const olLayer = map.getLayerById?.(id);
    if (!olLayer) continue;
    const defaultVis =
      layerDef.properties?.defaultVisible ??
      layerDef.properties?.visible ??
      true;
    const defaultOp =
      layerDef.properties?.defaultOpacity ?? layerDef.properties?.opacity ?? 1;
    olLayer.setVisible?.(defaultVis);
    if (layerDef.type !== "Group") {
      olLayer.setOpacity?.(defaultOp);
    }
  }
  return true;
}
