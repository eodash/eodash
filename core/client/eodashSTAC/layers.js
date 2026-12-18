import {
  getIndicatorLayers,
  buildIndicatorDataLayers,
  normalizeBaseLayers,
} from "@eodash/stac";
import {
  bboxToViewExtent,
  getProjection,
  getProjectionCode,
  sanitizeBbox,
  OBSERVATION_POINT_THEMES,
} from "@eodash/stac/helpers";
import { assignLayers } from "@/store/actions";
import {
  defaultBaseLayers,
  hasRestoredView,
  layerTimeProperties,
  shouldZoomToExtent,
} from "@/utils/states";
import { useSTAcStore } from "@/store/stac";
import { availableMapProjection, isGlobe, mapProjection } from "@/store/states";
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

// base layers in other projections, e.g. polar stereographic, cover part of
// the world: shown in another projection they leave the rest white or break
const WORLD_PROJECTIONS = ["EPSG:3857", "EPSG:4326", "CRS:84"];

/**
 * Each map's base layers before the ones that do not cover the world were
 * dropped, for {@link restoreBaseLayers}.
 * @type {WeakMap<import("@eox/map").EOxMap, import("@eox/map").EoxLayer[]>}
 */
const collectionBaseLayers = new WeakMap();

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
export const assignGroupLayers = (map, id, layers, event) =>
  assignLayers(map, patchGroupLayers(map?.layers ?? [], id, layers), event);

/**
 * Drops the base layers that do not cover the world, keeping them for
 * {@link restoreBaseLayers}.
 *
 * @param {import("@eox/map").EOxMap} map - Main or compare map instance
 */
export const assignWorldBaseLayers = async (map) => {
  // an earlier switch already dropped them; keeps a base layer picked since
  if (collectionBaseLayers.has(map)) return;
  await assignGroupLayers(
    map,
    BASE_LAYERS_GROUP,
    worldBaseLayers(map, groupLayers(map.layers, BASE_LAYERS_GROUP)),
  );
};

/**
 * Whether a projection shows only the base layers covering the world: the globe,
 * or a projection other than the one the collection declares.
 *
 * @param {string} code - Projection code, or `"globe"`
 */
export const showsWorldBaseLayers = (code) => {
  const native = availableMapProjection.value;
  return code === "globe" || (!!native && code !== native);
};

/**
 * Brings back the base layers {@link assignWorldBaseLayers} dropped.
 *
 * @param {import("@eox/map").EOxMap} map - Main or compare map instance
 */
export const restoreBaseLayers = async (map) => {
  const baseLayers = collectionBaseLayers.get(map);
  if (!baseLayers) return;
  collectionBaseLayers.delete(map);
  await assignGroupLayers(map, BASE_LAYERS_GROUP, baseLayers);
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
  // not in `buildIndicatorLayers`: the timelapse must not touch the kept base layers
  const worldOnly =
    map && showsWorldBaseLayers(isGlobe.value ? "globe" : mapProjection.value);
  if (map && !worldOnly) collectionBaseLayers.delete(map);
  await assignLayers(
    map,
    worldOnly
      ? patchGroupLayers(
          layers,
          BASE_LAYERS_GROUP,
          worldBaseLayers(map, groupLayers(layers, BASE_LAYERS_GROUP)),
        )
      : layers,
    event,
  );
  // a hidden map can miss a 3D switch, e.g. compare
  if (map && (map.projection === "globe") !== isGlobe.value) {
    map.projection = isGlobe.value ? "globe" : mapProjection.value;
  }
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

  // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
  const code = getProjectionCode(map.OLprojection);
  const projection = getProjection(collection);
  const viewExtent = bboxToViewExtent(
    sanitizeBbox([...bbox]),
    code,
    transformExtent,
    map.map.getView().getProjection().getExtent(),
    typeof projection === "object" && projection.name === code
      ? projection.lonLatExtent
      : undefined,
  );
  if (!viewExtent) {
    return;
  }
  const [minX, minY, maxX, maxY] = viewExtent;
  // Pad horizontal extent by 75% on each side so the collection fits within
  // the central 30%-70% (40%) of the viewport width, avoiding side panel overlap.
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
      viewProjection: getProjectionCode(map?.OLprojection) || "EPSG:3857",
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

  await registerProjections([...projections, ...dataProjections]);

  const footprints = map?.layers?.find(
    (layer) => layer.type === "Group" && layer.properties?.id === CATALOG_GROUP,
  );

  return {
    layers: [
      layerGroup(BASE_LAYERS_GROUP, baseLayers),
      ...(footprints ? [footprints] : []),
      layerGroup(ANALYSIS_GROUP, dataLayers),
      ...(overLayers.length ? [layerGroup(OVERLAY_GROUP, overLayers)] : []),
    ],
    items,
  };
};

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

  await registerProjections(projections);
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
      projectionExtent: map?.map.getView().getProjection().getExtent(),
      // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
      viewProjection: getProjectionCode(map?.OLprojection) || "EPSG:3857",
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
    properties: { id, ...GROUPS[id]?.properties },
    layers,
  };
}

/**
 * Keeps `baseLayers` for {@link restoreBaseLayers} and returns the ones in a
 * world projection, with one of them visible.
 *
 * @param {import("@eox/map").EOxMap} map - The map the base layers belong to
 * @param {import("@eox/map").EoxLayer[]} baseLayers
 * @returns {import("@eox/map").EoxLayer[]}
 */
function worldBaseLayers(map, baseLayers) {
  // a copy: eox-map keeps writing visibility into the definitions it was given
  collectionBaseLayers.set(
    map,
    normalizeBaseLayers(baseLayers, defaultBaseLayers.value),
  );
  return normalizeBaseLayers(
    baseLayers.filter((layer) =>
      WORLD_PROJECTIONS.includes(
        // @ts-expect-error eox-map types this as ProjectionLike, it is a code here
        ("source" in layer && getProjectionCode(layer.source?.projection)) ||
          "EPSG:3857",
      ),
    ),
    defaultBaseLayers.value,
  );
}

/**
 * The layers of the group `id` within `layers`.
 *
 * @param {import("@eox/map").EoxLayer[]} layers
 * @param {string} id
 * @returns {import("@eox/map").EoxLayer[]}
 */
function groupLayers(layers, id) {
  const group = layers.find((layer) => layer.properties?.id === id);
  return group && "layers" in group ? group.layers : [];
}

/**
 * Resolves the sort order for a layer group.
 * @param {string} [id] - Layer group identifier
 * @returns {number}
 */
function groupOrder(id) {
  return GROUPS[id ?? ""]?.order ?? -1;
}
