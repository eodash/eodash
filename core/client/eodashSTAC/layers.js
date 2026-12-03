import {
  getIndicatorLayers,
  buildIndicatorDataLayers,
  normalizeBaseLayers,
} from "@eodash/stac";
import {
  getProjectionCode,
  getLayerCollectionPrefix,
  sanitizeBbox,
  OBSERVATION_POINT_THEMES,
} from "@eodash/stac/helpers";
import { assignLayers } from "@/store/actions";
import {
  baselineCompareLayerConfigDefaults,
  baselineLayerConfigDefaults,
  defaultBaseLayers,
  hasRestoredView,
  layerControlFormValue,
  layerControlFormValueCompare,
  layerTimeProperties,
  restoredCompareLayersState,
  restoredLayersState,
  shouldZoomToExtent,
} from "@/utils/states";
import {
  applyRestoredLayerProperties,
  countCollectionLayers,
  findRestoredLayerEntry,
  getFlatLayers,
  resolveDefaultLayerDatetime,
} from "@/utils/layer-state-helpers";
import { useSTAcStore } from "@/store/stac";
import {
  registerProjections,
  setMapProjFromCol,
} from "@/eodashSTAC/projection";
import { transformExtent } from "@eox/map";
import axios from "@/plugins/axios";

export const BASE_LAYERS_GROUP = "BaseLayersGroup";
export const CATALOG_GROUP = "CatalogGroup";
export const ANALYSIS_GROUP = "AnalysisGroup";
export const PROCESS_GROUP = "ProcessGroup";
export const OVERLAY_GROUP = "OverlayGroup";

/**
 * @typedef {object} LayerGroupDefinition
 * @property {number} order - Stacking order for the layer group
 * @property {Record<string, any>} properties - Layer group properties excluding id
 */

/**
 * Predefined map layer group definitions.
 *
 * @type {Record<string, LayerGroupDefinition>}
 */
const GROUPS = {
  [BASE_LAYERS_GROUP]: { order: 0, properties: { title: "Base Layers" } },
  [CATALOG_GROUP]: { order: 1, properties: { title: "Item Footprints" } },
  [ANALYSIS_GROUP]: {
    order: 2,
    properties: { title: "Data Layers", layerControlExpand: true },
  },
  [PROCESS_GROUP]: {
    order: 3,
    properties: { title: "Process Layers", layerControlExpand: true },
  },
  [OVERLAY_GROUP]: { order: 4, properties: { title: "Overlay Layers" } },
};

/**
 * Updates a specific layer group on the map while preserving other groups.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance
 * @param {string} id - Layer group identifier
 * @param {import("@eox/map").EoxLayer[]} layers - New layers for the group
 * @param {import("@/types").LayersEventBusKeys} [event] - Event name to emit after assignment
 */
export const assignGroupLayers = (map, id, layers, event) => {
  const patched = patchGroupLayers(map?.layers ?? [], id, layers);
  const group = patched.find((layer) => layer.properties?.id === id);
  if (group?.type === "Group") {
    const currentGroup = map?.getLayerById?.(id);
    const restored =
      map?.id === "compare"
        ? restoredCompareLayersState.value
        : restoredLayersState.value;
    group.visible =
      currentGroup?.getVisible?.() ?? restored?.[id]?.visible ?? true;
  }
  return assignLayers(map, patched, event);
};

/**
 * Builds and assigns all base, data, and overlay layers for a selected indicator.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance
 * @param {object} options
 * @param {import("@eodash/stac").Reader[]} options.readers - STAC readers for the indicator
 * @param {import("@eodash/stac").STACCollection | null} options.stac - Selected STAC collection
 * @param {string | import("@eodash/stac").STACItem} [options.timeOrItem] - Datetime string or STAC item
 * @param {import("@/types").LayersEventBusKeys} [options.event] - Event name to emit after assignment
 * @returns {Promise<import("@eodash/stac").STACItem[]>} Rendered STAC items
 */
export const updateIndicatorLayers = async (
  map,
  { readers, stac, timeOrItem, event },
) => {
  if (!stac) {
    return [];
  }

  if (map?.id === "main") {
    await setMapProjFromCol(stac);
  }

  const { layers, items } = await buildIndicatorLayers(map, {
    readers,
    stac,
    timeOrItem,
  });
  await assignLayers(map, layers, event);
  zoomToCollection(map, stac);

  return items;
};

/**
 * Moves the main map to a collection's extent.
 *
 * A link that carried its own position keeps it, but only for the collection it
 * named, and a selected item keeps the fit the catalog made for it.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance
 * @param {import("@eodash/stac").STACCollection | null} [collection] - Rendered STAC collection
 */
export const zoomToCollection = (map, collection) => {
  if (map?.id !== "main" || !shouldZoomToExtent.value) {
    return;
  }
  if (hasRestoredView.value) {
    hasRestoredView.value = false;
    return;
  }

  // the catalog has already fitted the map to the item it selected
  if (useSTAcStore().selectedItem) {
    return;
  }

  const bbox = collection?.extent?.spatial?.bbox?.[0];
  if (!bbox) {
    return;
  }

  const [minX, minY, maxX, maxY] = transformExtent(
    sanitizeBbox([...bbox]),
    "EPSG:4326",
    map.OLprojection,
  );
  // Pad horizontal extent by 75% on each side so the collection fits within
  // the central 30%–70% (40%) of the viewport width, avoiding side panel overlap.
  const padX = (maxX - minX) * 0.75;
  map.zoomExtent = [minX - padX, minY, maxX + padX, maxY];
};

/**
 * Builds base, data, and overlay layer groups for a STAC collection and registers required projections.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance used for projection resolution
 * @param {object} options
 * @param {import("@eodash/stac").Reader[]} options.readers - STAC readers for layer generation
 * @param {import("@eodash/stac").STACCollection} options.stac - STAC collection definition
 * @param {string | import("@eodash/stac").STACItem} [options.timeOrItem] - Datetime string or STAC item
 * @param {import("@eodash/stac").BuildContext} [options.context] - Context options for building layers
 * @param {import("@eox/map").EoxLayer[]} [options.defaultBaseLayers] - Fallback base layers if none are defined
 */
export const buildIndicatorLayers = async (
  map,
  { readers, stac, timeOrItem, context, defaultBaseLayers: baseLayersFallback },
) => {
  const { supportedUpscalingEndpoints, tileMatrixSetRegistry } = useSTAcStore();
  const { layers: indicatorLayers, projections } = await getIndicatorLayers(
    stac,
    {
      client: axios,
      // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
      viewProjection: getProjectionCode(map?.projection) || "EPSG:3857",
      tileMatrixSets: tileMatrixSetRegistry,
      upscalingEndpoints: supportedUpscalingEndpoints,
    },
  );

  const baseLayers = normalizeBaseLayers(
    indicatorLayers.filter((l) => l.properties?.group === "baselayer"),
    baseLayersFallback ?? defaultBaseLayers.value,
  );
  const overLayers = indicatorLayers.filter(
    (l) => l.properties?.group === "overlay",
  );

  const {
    layers: dataLayers,
    projections: dataProjections,
    items,
  } = await buildDataLayers(map, { readers, stac, timeOrItem, context });

  const footprints = map?.layers?.find(
    (layer) => layer.type === "Group" && layer.properties?.id === CATALOG_GROUP,
  );

  const fullLayers = [
    layerGroup(BASE_LAYERS_GROUP, baseLayers),
    ...(footprints ? [footprints] : []),
    layerGroup(ANALYSIS_GROUP, dataLayers),
    ...(overLayers.length ? [layerGroup(OVERLAY_GROUP, overLayers)] : []),
  ];

  const extraProjections = await applyRestoredPropertiesForMap(
    map,
    fullLayers,
    readers,
  );
  await registerProjections([
    ...projections,
    ...dataProjections,
    ...extraProjections,
  ]);

  return {
    layers: fullLayers,
    items,
  };
};

/**
 * Helper to apply restored layer properties (and per-layer datetime rebuilds) according to the map instance.
 *
 * @param {import("@eox/map").EOxMap | null} map
 * @param {import("@eox/map").EoxLayer[]} layers
 * @param {import("@eodash/stac").Reader[]} [readers]
 * @returns {Promise<import("@eodash/stac").Projection[]>}
 */
async function applyRestoredPropertiesForMap(map, layers, readers = []) {
  const isCompare = map?.id === "compare";
  const restored = isCompare
    ? restoredCompareLayersState.value
    : restoredLayersState.value;
  const baselineConfig = isCompare
    ? baselineCompareLayerConfigDefaults.value
    : baselineLayerConfigDefaults.value;
  const formValues = isCompare
    ? layerControlFormValueCompare.value
    : layerControlFormValue.value;

  /** @type {import("@eodash/stac").Projection[]} */
  const extraProjections = [];

  if (restored && readers.length) {
    const flatBefore = getFlatLayers(layers);
    const collectionCounts = countCollectionLayers(flatBefore);

    /** @type {Set<string>} */
    const updatedCollections = new Set();
    for (const layer of flatBefore) {
      if (!layer.properties?.id || layer.type === "Group") continue;
      const id = layer.properties.id;
      const override = findRestoredLayerEntry(id, restored, collectionCounts);
      if (!override?.datetime || layer.properties?.layerDatetime?.sliceMap) {
        continue;
      }
      const defaultDt = resolveDefaultLayerDatetime(layer);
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
      );
      if (rebuilt?.length) {
        extraProjections.push(...(projections ?? []));
        // Transfer defaultDatetime onto the replaced layers of this collection
        for (const nextLayer of getFlatLayers(rebuilt)) {
          if (
            nextLayer.properties &&
            getLayerCollectionPrefix(nextLayer.properties.id) === prefix &&
            defaultDt !== undefined
          ) {
            nextLayer.properties.defaultDatetime = defaultDt;
            nextLayer.properties.layerControlExpand = true;
            nextLayer.properties.layerControlToolsExpand = true;
          }
        }
        layers.splice(0, layers.length, ...rebuilt);
      }
    }
  }

  applyRestoredLayerProperties(layers, restored, baselineConfig, formValues);
  return extraProjections;
}

/**
 * Rebuilds and assigns data layers for the given datetime or STAC item.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance
 * @param {object} options
 * @param {import("@eodash/stac").Reader[]} options.readers - STAC readers for the indicator
 * @param {import("@eodash/stac").STACCollection | null} [options.stac] - STAC collection definition
 * @param {string | import("@eodash/stac").STACItem} [options.timeOrItem] - Datetime string or STAC item
 * @param {import("@/types").LayersEventBusKeys} [options.event] - Event name to emit after assignment
 * @returns {Promise<import("@eodash/stac").STACItem[]>} Rendered STAC items
 */
export const assignDataLayers = async (
  map,
  { readers, stac, timeOrItem, event },
) => {
  const { layers, projections, items } = await buildDataLayers(map, {
    readers,
    stac,
    timeOrItem,
  });

  const extraProjections = await applyRestoredPropertiesForMap(
    map,
    layers,
    readers,
  );

  await registerProjections([...projections, ...extraProjections]);
  await assignGroupLayers(map, ANALYSIS_GROUP, layers, event);
  return items;
};

/**
 * Builds data layers, projections, and STAC items from readers for a given datetime or item without assigning them.
 *
 * @param {import("@eox/map").EOxMap | null} map - Map instance
 * @param {object} options
 * @param {import("@eodash/stac").Reader[]} options.readers - STAC readers for layer generation
 * @param {import("@eodash/stac").STACCollection | null} [options.stac] - STAC collection definition
 * @param {string | import("@eodash/stac").STACItem} [options.timeOrItem] - Datetime string or STAC item
 * @param {import("@eodash/stac").BuildContext} [options.context] - Build context configuration
 */
async function buildDataLayers(map, { readers, stac, timeOrItem, context }) {
  const { layerExtent, observationPointThemes } = useSTAcStore();
  const themes = {
    ...OBSERVATION_POINT_THEMES,
    ...(observationPointThemes ?? {}),
  };
  return buildIndicatorDataLayers({
    readers,
    stac: stac ?? undefined,
    timeOrItem,
    context: {
      layerExtent,
      transformExtent,
      // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
      viewProjection: getProjectionCode(map?.projection) || "EPSG:3857",
      ...layerTimeProperties,
      ...context,
    },
    themes,
    currentLayers: map?.layers ?? [],
  });
}

/**
 * Updates a layer group within a layer array and maintains group ordering.
 *
 * @param {import("@eox/map").EoxLayer[]} currentLayers - Current map layers
 * @param {string} id - Target group identifier
 * @param {import("@eox/map").EoxLayer[]} newLayers - New layers for the group
 * @returns {import("@eox/map").EoxLayer[]} Updated layers sorted by group order
 */
function patchGroupLayers(currentLayers, id, newLayers) {
  const patched = [...currentLayers];
  const index = patched.findIndex(
    (layer) => layer.type === "Group" && layer.properties?.id === id,
  );

  if (index === -1 && !newLayers.length) {
    return patched;
  }

  patched[index === -1 ? patched.length : index] = layerGroup(id, newLayers);
  return patched.sort(
    (a, b) => groupOrder(a.properties?.id) - groupOrder(b.properties?.id),
  );
}

/**
 * @param {string} id
 * @param {import("@eox/map").EoxLayer[]} layers
 * @returns {import("@eox/map/src/layers").EOxLayerTypeGroup}
 */
function layerGroup(id, layers) {
  return {
    type: "Group",
    visible: true,
    properties: { id, defaultVisible: true, ...GROUPS[id]?.properties },
    layers,
  };
}

/**
 * Resolves the sort order for a layer group.
 * @param {string} [id] - Layer group identifier
 * @returns {number}
 */
function groupOrder(id) {
  return GROUPS[id ?? ""]?.order ?? -1;
}
