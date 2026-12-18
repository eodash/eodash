import {
  errorState,
  mapEl,
  mapCompareEl,
  registeredProjections,
  mapProjection,
  activeTemplate,
  datetime,
  poi,
  comparePoi,
  areChartsSeparateLayout,
  chartData,
  compareChartData,
  isGlobe,
} from "@/store/states";
import {
  eodashCollections,
  eodashCompareCollections,
  useSTAcStore,
} from "@/store/stac";
import {
  assignDataLayers,
  assignWorldBaseLayers,
  restoreBaseLayers,
  showsWorldBaseLayers,
} from "@/eodashSTAC/layers";
import { renderMosaic, useMosaicState } from "@/eodashSTAC/mosaic";
import { getProjectionCode } from "@eodash/stac/helpers";
import registerProjectionDefinition from "@eox/map/src/helpers/register-projection";
import registerProjectionFromCode from "@eox/map/src/helpers/register-projection-from-code";
import { useEmitLayersUpdate } from "@/composables";
import { setMapView } from "@/utils";
import { transform } from "@eox/map";
import log from "loglevel";

/**
 * Returns the current layers of {@link mapEl}.
 *
 * @returns {import("@eox/map").EoxLayer[]}
 */
export const getLayers = () => mapEl.value?.layers ?? [];

/**
 * Returns the current layers of {@link mapCompareEl}.
 *
 * @returns {import("@eox/map").EoxLayer[]}
 */
export const getCompareLayers = () => mapCompareEl.value?.layers ?? [];

/**
 * Assigns layers to an EOxMap instance and emits an update event when provided.
 *
 * @param {(import("@eox/map").EOxMap) | null} [map] - Map instance
 * @param {Record<string, any>[]} [layers] - Layers to assign
 * @param {import("@/types").LayersEventBusKeys} [event] - Optional event to emit
 */
export const assignLayers = async (map, layers, event) => {
  if (!map || !layers) {
    return;
  }
  try {
    // Clean up selectInteractions belonging to nested group layers that are being removed,
    // as @eox/map's Group updateLayer only removes the OL layer without calling removeSelect,
    // which otherwise leaves a stale changeLayerListener that detaches the shared tooltip overlay.
    const nextLayerIds = new Set();
    const collectIds = (/** @type {Record<string, any>[]} */ list) => {
      for (const l of list) {
        if (l.properties?.id) nextLayerIds.add(l.properties.id);
        if (Array.isArray(l.layers)) collectIds(l.layers);
      }
    };
    collectIds(layers);

    for (const [selectId, interaction] of Object.entries(
      map.selectInteractions ?? {},
    )) {
      const layerId = interaction?.selectLayer?.get?.("id");
      if (layerId && !nextLayerIds.has(layerId)) {
        map.removeSelect(selectId);
      }
    }

    map.layers = /** @type {import("@eox/map").EoxLayer[]} */ (layers);

    const tooltipOverlay = map.map?.getOverlayById?.("eox-map-tooltip");
    if (tooltipOverlay && !tooltipOverlay.getMap()) {
      tooltipOverlay.setMap(map.map);
    }
  } catch (error) {
    errorState.value = {
      message: "Some layers could not be rendered correctly",
      details: `${error}`,
      severity: "warning",
    };
    return;
  }
  if (event) {
    useEmitLayersUpdate(event, map, layers);
  }
};

/**
 * Registers a spatial projection definition globally in proj4 and OpenLayers.
 *
 * @param {import("@eodash/stac").Projection} [projection] - Projection code or definition object
 */
export const registerProjection = async (projection) => {
  const code = getProjectionCode(projection);
  const registered = registeredProjections.includes(code);
  if (
    !code ||
    (registered && !(typeof projection === "object" && projection.extent))
  ) {
    return;
  }
  log.debug("Registering projection", code);
  if (typeof projection === "object") {
    // @ts-expect-error eox-map types `def` as a proj4 string or object; proj4 also parses PROJJSON
    registerProjectionDefinition(code, projection.def, projection.extent);
  } else {
    await registerProjectionFromCode(code).catch((e) => {
      // an unknown code in a catalog must not stop the collection from opening
      console.warn("[eodash] Could not register projection", code, e);
    });
  }
  if (!registered) registeredProjections.push(code);
};
/**
 * Sets the projection of both maps. No projection means EPSG:3857.
 *
 * @param {import("@eodash/stac").Projection} [projection]
 */
export const changeMapProjection = async (projection) => {
  const code = getProjectionCode(projection) || "EPSG:3857";
  await registerProjection(projection);
  for (const map of [mapEl.value, mapCompareEl.value]) {
    if (!map) continue;
    // eox-map turns a center the target cannot show, e.g. a pole in Mercator, into NaN
    const [lon, lat] = map.lonLatCenter;
    if (!transform([lon, lat], "EPSG:4326", code).every(Number.isFinite)) {
      setMapView(map, [lon, Math.max(-85, Math.min(85, lat))]);
    }
    map.projection = code;
  }
};

/**
 * Switches the maps to a projection the user picked, or to the 3D globe, and keeps
 * the 2D pick across indicator changes.
 *
 * @param {import("@eodash/stac").Projection | "globe"} projection
 */
export const selectMapProjection = async (projection) => {
  const code = getProjectionCode(projection);
  if (!mapEl.value) return;
  if (code === (isGlobe.value ? "globe" : mapEl.value.OLprojection)) return;
  const viewProjection = mapEl.value.OLprojection;
  const maps = mapCompareEl.value
    ? [mapEl.value, mapCompareEl.value]
    : [mapEl.value];
  const worldOnly = showsWorldBaseLayers(code);
  if (worldOnly) await Promise.all(maps.map(assignWorldBaseLayers));
  await (code === "globe" || isGlobe.value
    ? switchGlobe(projection)
    : changeMapProjection(projection));
  if (!worldOnly) await Promise.all(maps.map(restoreBaseLayers));
  if (code !== "globe") {
    // writing the shown projection back would lock the collection's in as a pick
    if (code !== mapProjection.value) mapProjection.value = code;

    const extent =
      typeof projection === "object" ? projection.extent : undefined;
    if (extent) {
      const [x, y] = transform(mapEl.value.lonLatCenter, "EPSG:4326", code);
      if (x < extent[0] || y < extent[1] || x > extent[2] || y > extent[3]) {
        mapEl.value.zoomExtent = extent;
      }
    }
  }
  // the globe shares a Web Mercator view, so entering or leaving it from there keeps the layers
  if (mapEl.value?.OLprojection === viewProjection) return;

  const {
    selectedStac,
    selectedCompareStac,
    selectedItem,
    selectedCompareItem,
  } = useSTAcStore();
  // a new projection means a new view, which drops the compare map's sync
  if (mapCompareEl.value && selectedCompareStac) {
    mapCompareEl.value.sync = "main";
  }

  const { latestLayer, isItemView, query } = useMosaicState();
  const rebuildMain = () => {
    if (latestLayer.value && !isItemView.value)
      return renderMosaic(query.value);
    // null means the user cleared the item, so the map stays empty
    if (selectedItem === null) return;
    return assignDataLayers(mapEl.value, {
      readers: eodashCollections,
      stac: selectedStac,
      timeOrItem: selectedItem ?? datetime.value,
      event: "time:updated",
    });
  };
  await Promise.all([
    rebuildMain(),
    selectedCompareStac &&
      selectedCompareItem !== null &&
      assignDataLayers(mapCompareEl.value, {
        readers: eodashCompareCollections,
        stac: selectedCompareStac,
        timeOrItem: selectedCompareItem ?? datetime.value,
        event: "compareTime:updated",
      }),
  ]);
};

/**
 * Sets the datetime the dashboard shows and rebuilds the data layers to match.
 * An open compare pane follows the same datetime.
 *
 * @param {string} value - ISO datetime
 */
export const setDatetime = async (value) => {
  datetime.value = value;
  const { selectedStac, selectedCompareStac } = useSTAcStore();

  await Promise.all([
    assignDataLayers(mapEl.value, {
      readers: eodashCollections,
      stac: selectedStac,
      timeOrItem: value,
      event: "time:updated",
    }),
    ...(selectedCompareStac
      ? [
          assignDataLayers(mapCompareEl.value, {
            readers: eodashCompareCollections,
            stac: selectedCompareStac,
            timeOrItem: value,
            event: "compareTime:updated",
          }),
        ]
      : []),
  ]);
};

/**
 *
 * @param {string} template
 */
export const setActiveTemplate = (template) => {
  activeTemplate.value = template;
  log.debug("Setting active template to", template);
};

/**
 * Checks whether the collection requires an EodashProcess widget.
 *
 * @param {import("@eodash/stac").STACCollection | null | undefined} collection
 * @param {boolean} [compare=false] - Whether to check for the compare collection
 * @returns {boolean}
 */
export const includesProcess = (collection, compare = false) => {
  const isPoiAlive = compare ? !!comparePoi.value : !!poi.value;

  return (
    collection?.links?.some((link) => link.rel === "service") || isPoiAlive
  );
};

/**
 * Checks whether the main or compare chart has data to display.
 *
 * @param {boolean} [compare=false] - Whether to check for the compare collection
 * @returns {boolean}
 */
export const shouldShowChartWidget = (compare = false) => {
  return (
    !!areChartsSeparateLayout.value &&
    !!(compare ? compareChartData.value : chartData.value)
  );
};

/**
 * Enters or leaves the 3D globe on main, and on compare when it shows a collection.
 *
 * @param {import("@eodash/stac").Projection} [projection] - the 2D projection to leave into
 */
async function switchGlobe(projection) {
  if (!mapEl.value) return;
  const compareMap = mapCompareEl.value;
  const maps =
    compareMap &&
    (useSTAcStore().selectedCompareStac || compareMap.projection === "globe")
      ? [mapEl.value, compareMap]
      : [mapEl.value];
  const leaving = isGlobe.value;
  if (leaving) {
    // eox-map leaves the globe at the end of a camera flight and only then shows the 2D
    // view; touching the map earlier cancels that flight, so wait for the first 2D move end
    const left = new Promise((resolve) => maps[0].map.once("moveend", resolve));
    await changeMapProjection(projection);
    await left;
  } else {
    // eox-map moves to Web Mercator for the globe without clamping the poles
    await changeMapProjection();
    for (const map of maps) map.projection = "globe";
  }
  isGlobe.value = !leaving;
}
