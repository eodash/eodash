import {
  assignGlobeBaseLayers,
  restoreBaseLayers2D,
} from "@/eodashSTAC/layers";
import { setActiveTemplate } from "@/store/actions";
import { useSTAcStore } from "@/store/stac";
import {
  activeTemplate,
  availableMapProjection,
  compareIndicator,
  isGlobe,
  mapCompareEl,
  mapEl,
} from "@/store/states";
import { easeOut } from "ol/easing.js";
import { ref } from "vue";

export const switchGlobe = () => {
  if (!mapEl.value) {
    return;
  }
  const compareMap = mapCompareEl.value;
  const maps =
    compareMap &&
    (useSTAcStore().selectedCompareStac || compareMap.projection === "globe")
      ? [mapEl.value, compareMap]
      : [mapEl.value];
  for (const map of maps) {
    if (isGlobe.value) {
      // exit using the selected collection's projection
      map.projection = availableMapProjection.value || "EPSG:3857";
      restoreBaseLayers2D(map);
    } else {
      // before entering, so the globe never builds the dropped layers
      assignGlobeBaseLayers(map);
      map.projection = "globe";
    }
  }
  // a projection change gives each map a new view, which unlinks the compare map
  const [main, compare] = maps;
  if (compare) {
    compare.sync = main.id;
  }
  isGlobe.value = !isGlobe.value;
};

export const onMapZoomOut = () => {
  const map = mapEl.value?.map;
  const currentZoom = map?.getView().getZoom();
  if (currentZoom !== undefined && currentZoom !== null) {
    const view = map?.getView();

    if (view !== undefined && view.getZoom()) {
      view.animate({
        zoom: currentZoom - 1,
        duration: 250,
        easing: easeOut,
      });
    }
  }
};

export const onMapZoomIn = () => {
  const map = mapEl.value?.map;
  const currentZoom = map?.getView().getZoom();
  if (currentZoom !== undefined && currentZoom !== null) {
    const view = map?.getView();

    if (view !== undefined && view.getZoom()) {
      view.animate({
        zoom: currentZoom + 1,
        duration: 250,
        easing: easeOut,
      });
    }
  }
};

export const showCompareIndicators = ref(false);
/**
 *
 * @param {boolean | {
 * compareTemplate?:string;
 * fallbackTemplate?:string;
 * itemFilterConfig?:Partial<InstanceType<import("./EodashItemFilter.vue").default>["$props"]>
 * }} compareIndicators
 */
export const onSelectCompareIndicator = (compareIndicators) => {
  const compareTemplate =
    (typeof compareIndicators === "object" &&
      compareIndicators.compareTemplate) ||
    "compare";
  setActiveTemplate(compareTemplate);
  showCompareIndicators.value = !showCompareIndicators.value;
};

/**
 *
 * @param {boolean | {
 * compareTemplate?:string;
 * fallbackTemplate?:string;
 * itemFilterConfig?:Partial<InstanceType<import("./EodashItemFilter.vue").default>["$props"]>
 * }} compareIndicators
 */
export const onCompareClick = (compareIndicators) => {
  const store = useSTAcStore();
  const compareTemplate =
    (typeof compareIndicators === "object" &&
      compareIndicators.compareTemplate) ||
    "compare";
  const isCompareTemplate = activeTemplate.value === compareTemplate;

  if (
    store.selectedCompareStac ||
    compareIndicator.value ||
    isCompareTemplate
  ) {
    showCompareIndicators.value = false;
    store.resetSelectedCompareSTAC();
    if (isCompareTemplate) {
      const fallbackTemplate =
        (typeof compareIndicators === "object" &&
          compareIndicators.fallbackTemplate) ||
        "expert";
      setActiveTemplate(fallbackTemplate);
    }
    return;
  }

  if (compareIndicators) {
    showCompareIndicators.value = !showCompareIndicators.value;
  }
};

export const onGeolocationClick = () => {
  const map = mapEl.value?.map;
  if (!map) return;
  const control = /** @type {any} */ (
    map
      .getControls()
      .getArray()
      .find((c) => !!(/** @type {any} */ (c).centerOnPosition))
  );
  if (control) {
    control.centerOnPosition();
  }
};
