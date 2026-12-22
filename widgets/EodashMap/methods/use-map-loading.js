import { toRaw, watch } from "vue";
import { inView } from "ol/layer/Layer";
import { loading } from "@/store/states";

/**
 * Tracks map loading state via `loading.activeLoads`, the same counter used by
 * the axios plugin. Each map, and the 3D globe shown in its place, adds one load while loading.
 *
 * @param {import("vue").Ref<import("@eox/map").EOxMap | null>} mapElement
 * @param {import("vue").Ref<import("@eox/map").EOxMap | null>} compareMapElement
 */
export const useMapLoading = (mapElement, compareMapElement) => {
  /** @type {import("vue").WatchCallback<import("@eox/map").EOxMap | null>} */
  const onElement = (element, _, onCleanup) => {
    if (element) onCleanup(trackMap(toRaw(element)));
  };
  watch(mapElement, onElement, { immediate: true });
  watch(compareMapElement, onElement, { immediate: true });
};

/**
 * Replaces OL's `loadstart`/`loadend`, which miss two cases:
 * - a visible source still reading its metadata (state `loading`, e.g. GeoZarr or
 *   GeoTIFF), since OL only checks `source.loading`:
 *   https://github.com/openlayers/openlayers/issues/16483. Visibility follows the
 *   rule proposed there, including the layer's zoom and resolution range.
 * - tiles loading after a source's key changed (e.g. a GeoZarr time slice): the
 *   renderer marks those frames as animating, and OL skips load events on them.
 *
 * @param {import("@eox/map").EOxMap} element
 * @returns {() => void} Stops tracking.
 */
function trackMap(element) {
  const { map } = element;
  let isLoading = false;
  /** @type {(() => void) | null} */
  let stopGlobe = null;

  /** @param {import("ol/MapEvent").default} evt */
  const onPostRender = ({ frameState }) => {
    // a hidden map renders no frame; under the globe, eox-map has already set `globe`
    if (!frameState) {
      isLoading = setLoading(isLoading, false);
      if (!stopGlobe && element.globe)
        stopGlobe = trackGlobe(element.globe.planet);
      return;
    }
    stopGlobe?.();
    stopGlobe = null;
    const { tileQueue, layerStatesArray, viewState } = frameState;
    isLoading = setLoading(
      isLoading,
      tileQueue.getTilesLoading() > 0 ||
        tileQueue.getCount() > 0 ||
        map.getLoadingOrNotReady() ||
        layerStatesArray.some(
          (state) =>
            inView(state, viewState) &&
            state.layer.getSource()?.getState() === "loading",
        ),
    );
  };

  map.on("postrender", onPostRender);
  return () => {
    map.un("postrender", onPostRender);
    stopGlobe?.();
    isLoading = setLoading(isLoading, false);
  };
}

/**
 * A globe frame is loading until OpenGlobus has every visible tile ready.
 *
 * @param {any} planet - OpenGlobus planet
 * @returns {() => void} Stops tracking.
 */
function trackGlobe(planet) {
  const { events } = planet.renderer;
  const strategy = planet.quadTreeStrategy;
  let isLoading = false;
  const onDraw = () => {
    isLoading = setLoading(isLoading, !strategy.renderReady);
  };
  events.on("postdraw", onDraw);
  return () => {
    events.off("postdraw", onDraw);
    isLoading = setLoading(isLoading, false);
  };
}
/**
 * Adds or removes one load when the state flips.
 *
 * @param {boolean} wasLoading
 * @param {boolean} isLoading
 * @returns {boolean} The new state.
 */
function setLoading(wasLoading, isLoading) {
  if (isLoading !== wasLoading) loading.activeLoads += isLoading ? 1 : -1;
  return isLoading;
}
