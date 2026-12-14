import { onMounted, onUnmounted, watch } from "vue";
import {
  getTooltipProperties,
  isObservationPoints,
  OBSERVATION_POINTS_TOOLTIP,
} from "@eodash/stac";
import axios from "@/plugins/axios";
import log from "loglevel";
import { useOnLayersUpdate } from "@/composables";
import { useEodashActivity } from "@/composables/useActivity";
import { isGlobe } from "@/store/states";

export { useMapLoading } from "./use-map-loading";

/**
 * Handles updating {@link mapPosition} on movement on the map
 *
 * @param {import("vue").Ref<HTMLElement & Record<string,any> & {map:import("ol").Map } | null>} mapElement
 * @param {import("vue").Ref<(number | undefined)[]>} mapPosition
 */
export const useHandleMapMoveEnd = (mapElement, mapPosition) => {
  const emitActivity = useEodashActivity();

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} z
   * @param {unknown} [originalEvent]
   */
  const updatePosition = (x, y, z, originalEvent) => {
    const hadPosition = mapPosition.value.length === 3;
    if (
      hadPosition &&
      mapPosition.value[0] === x &&
      mapPosition.value[1] === y &&
      mapPosition.value[2] === z
    )
      return;
    mapPosition.value = [x, y, z];
    if (hadPosition) {
      emitActivity(
        "map-view-change",
        { x, y, z, mapId: mapElement.value?.id },
        originalEvent,
      );
    }
  };

  /** @type {import("ol/events").ListenerFunction} */
  const handleMoveEnd = (evt) => {
    const map = /** @type {import("ol").Map | undefined} */ (
      /** @type {any} */ (evt).map
    );
    const lonlat = mapElement.value?.lonLatCenter;
    const z = map?.getView().getZoom();
    if (
      lonlat &&
      !Number.isNaN(lonlat[0]) &&
      !Number.isNaN(lonlat[1]) &&
      z !== undefined &&
      !Number.isNaN(z)
    ) {
      updatePosition(lonlat[0], lonlat[1], z, evt);
    }
  };

  const handleGlobeMoveEnd = () => {
    const camera = mapElement.value?.globe?.planet?.camera;
    const lonLat = camera?.getLonLat();
    if (!lonLat) return;
    const { lon, lat, height } = lonLat;
    // eox-map's altitude-to-zoom formula, so `mapPosition` holds a zoom in 3D too
    const zoom =
      Math.log2(21_050_000 / height) +
      (mapElement.value?.globeConfig?.useHighLOD ? 1 : 2);
    if (![lon, lat, zoom].some(Number.isNaN)) {
      updatePosition(lon, lat, zoom);
    }
  };

  /** @type {{ events: { off: Function } } | null} */
  let subscribedCamera = null;

  const subscribeGlobe = (retries = 3) => {
    if (!isGlobe.value) return; // toggled back out during retry
    const camera = mapElement.value?.globe?.planet?.camera;
    if (camera) {
      if (subscribedCamera === camera) return;
      camera.events.on("moveend", handleGlobeMoveEnd);
      subscribedCamera = camera;
      handleGlobeMoveEnd();
      return;
    }
    if (retries > 0) setTimeout(() => subscribeGlobe(retries - 1), 50);
  };
  const unsubscribeGlobe = () => {
    subscribedCamera?.events.off("moveend", handleGlobeMoveEnd);
    subscribedCamera = null;
  };

  const stopGlobeWatch = watch(isGlobe, (globe) =>
    globe ? subscribeGlobe() : unsubscribeGlobe(),
  );

  onMounted(() => {
    const map = mapElement.value?.map;
    map?.on("moveend", handleMoveEnd);
    // Seed mapPosition from the initial view
    handleMoveEnd(/** @type {any} */ ({ map }));
  });

  onUnmounted(() => {
    /** @type {import('ol/Map').default} */
    (mapElement.value?.map)?.un("moveend", handleMoveEnd);
    unsubscribeGlobe();
    stopGlobeWatch();
  });
};

/**
 *
 * @param {import("@eodash/stac").Reader[]} eodashCols
 * @param {import("vue").Ref<Exclude<import("@/types").EodashStyleJson["tooltip"],undefined>>} tooltipProperties
 * @param {boolean} enableCompare
 */

export const useUpdateTooltipProperties = (
  eodashCols,
  tooltipProperties,
  enableCompare = false,
) => {
  const updateTooltips = async () => {
    const tooltips = [];
    for (const ec of eodashCols) {
      if (ec.stac && isObservationPoints(ec.stac)) {
        tooltips.push(...OBSERVATION_POINTS_TOOLTIP);
      }
      if (ec.item) {
        tooltips.push(
          ...(await getTooltipProperties(ec.item, { client: axios })),
        );
      }
    }
    tooltipProperties.value = [
      ...new Map(tooltips.map((entry) => [entry.id, entry])).values(),
    ];
    log.debug("Updated tooltip properties", tooltipProperties.value);
  };

  watch(
    () => eodashCols.map((ec) => ec.item?.id ?? ec.stac?.id),
    () => {
      updateTooltips();
    },
    { immediate: true },
  );

  /**
   * Listen to events related to the main or compare map based on the enableCompare flag
   * @param {string} evt */
  const listenTo = (evt) =>
    enableCompare ? evt.includes("compare") : !evt.includes("compare");
  useOnLayersUpdate(async (evt) => {
    if (!listenTo(evt)) {
      return;
    }
    await updateTooltips();
  });
};
