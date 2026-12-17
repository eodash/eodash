<template>
  <span>
    <eox-map-compare
      class="fill-height fill-width overflow-none"
      .enabled="showCompare"
    >
      <eox-map
        id="main"
        slot="first"
        ref="eoxMap"
        class="fill-height fill-width overflow-none"
        .animationOptions="animationOptions"
        .center="initialCenter"
        .zoom="initialZoom"
        .controls="controls"
        .globeConfig="toRaw(globeConfig)"
      >
        <eox-map-tooltip
          :style="mainTooltipStyles"
          .propertyTransform="tooltipPropertyTransform('main')"
        />
      </eox-map>
      <eox-map
        id="compare"
        slot="second"
        ref="compareMap"
        class="fill-height fill-width overflow-none"
        .globeConfig="toRaw(globeConfig)"
      >
        <eox-map-tooltip
          :style="compareTooltipStyles"
          .propertyTransform="tooltipPropertyTransform('compare')"
        />
      </eox-map>
    </eox-map-compare>
    <div ref="geoTarget" style="display: none"></div>
    <div
      v-if="enableCursorCoordinates"
      id="cursor-coordinates"
      ref="cursor-coords"
    />
    <span v-if="enableScaleLine" id="scale-line" ref="scale-line" />
    <div
      class="map-buttons-container"
      :style="`margin: ${btnsPosition.gap}px 0 ${btnsPosition.gap}px 0; top: ${btnsTop}px;`"
    >
      <!-- prettier-ignore -->
      <EodashMapBtns
        :style="{
          gridColumn: (indicator || compareIndicator || poi) ? responsiveX : '12',
          gridRow: responsiveY,
        }"
        :exportMap="(indicator || compareIndicator || poi) ? btnsProps.exportMap : false"
        :changeProjection="(indicator || compareIndicator || poi) ? btnsProps.changeProjection : false
        "
        :compareIndicators="(indicator || compareIndicator || poi) ? btnsProps.compareIndicators : false
        "
        :backToPOIs="(indicator || compareIndicator || poi) ? btnsProps.backToPOIs : false
        "
        :enableSearch="(indicator || compareIndicator || poi) ? btnsProps.enableSearch : false
        "
        :enableZoom="(indicator || compareIndicator || poi) ? btnsProps.enableZoom : false
        "
        :enableGeolocation="(indicator || compareIndicator || poi) ? btnsProps.enableGeolocation : false
        "
        :enableFeedback="(indicator || compareIndicator || poi) ? btnsProps.enableFeedback : false"
        :searchParams="btnsProps.searchParams"
        :projectionOptions="projectionOptions"
      />
    </div>
  </span>
</template>
<script setup>
import "@eox/map";
import "@eox/map/src/plugins/advancedLayersAndSources";
import {
  nextTick,
  computed,
  onMounted,
  ref,
  toRaw,
  useTemplateRef,
  watch,
} from "vue";
import {
  datetime,
  mapEl,
  mapPosition,
  mapCompareEl,
  indicator,
  compareIndicator,
  isGlobe,
  poi,
  tooltipAdapter,
  availableMapProjection,
} from "@/store/states";
import { mdiEarth } from "@mdi/js";
import { storeToRefs } from "pinia";
import {
  eodashCollections,
  eodashCompareCollections,
  useSTAcStore,
} from "@/store/stac";
import { useDisplay, useLayout } from "vuetify";
import {
  defaultBaseLayers,
  layerControlFormValue,
  layerControlFormValueCompare,
  shouldZoomToExtent,
} from "@/utils/states";
import {
  BASE_LAYERS_GROUP,
  assignGroupLayers,
  updateIndicatorLayers,
} from "@/eodashSTAC/layers";
import {
  useHandleMapMoveEnd,
  useMapLoading,
  useUpdateTooltipProperties,
} from "^/EodashMap/methods";
import { inAndOut } from "ol/easing.js";
import mustache from "mustache";
import EodashMapBtns from "^/EodashMap/EodashMapBtns.vue";
import { getProjectionCode } from "@eodash/stac/helpers";
import { selectMapProjection } from "@/store/actions";

const props = defineProps({
  /**
   * Default base layers of the map, expects a layer array that will be injected to the BaseLayers group.
   * A collection that declares its own base layers replaces these;
   * The state `defaultBaseLayers` keeps them as the fallback for collections that do not declare it.
   * Set a layer's initial visibility with `visible` on the layer.
   */
  baseLayers: {
    /** @type {import("vue").PropType<import("@eox/map").EoxLayer[]>} */
    type: Array,
    default: () => [
      {
        type: "Tile",
        source: { type: "OSM" },
        properties: {
          id: "osm",
          title: "Background",
          layerControlExclusive: true,
        },
      },
    ],
  },
  enableCompare: {
    type: Boolean,
    default: false,
  },
  /**
   * Initial map center as [lon, lat]; falls back to the last stored map position.
   * @default [15, 48]
   */
  center: {
    type: /** @type {import("vue").PropType<[number, number]>} */ (
      /** @type {unknown} */ (Array)
    ),
    default: () => [mapPosition.value?.[0] ?? 15, mapPosition.value?.[1] ?? 48],
  },
  /**
   * Initial zoom level; falls back to the last stored map position.
   * @default 4
   */
  zoom: {
    type: Number,
    default: mapPosition.value?.[2] ?? 4,
  },
  /** Fly to the selected collection's spatial extent on selection. */
  zoomToExtent: {
    type: Boolean,
    default: true,
  },
  /** Show live cursor coordinates as a fixed overlay at the bottom-left of the map. */
  enableCursorCoordinates: {
    type: Boolean,
    default: true,
  },
  /** Show an OpenLayers scale-line control at the bottom-left of the map. */
  enableScaleLine: {
    type: Boolean,
    default: true,
  },
  /**
   * 3D Globe appearance and general configurations`:
   * - `terrain`: Option for whether or not there will be terrain on the globe projection.
   * - `useHighLOD`: Whether use high level of details or not
   * - `atmosphere`: Whether to draw an atmosphere around the globe.
   * - `stars`: Stars around the globe, `true` for the default star map, or the image
   * URLs of six cube faces. Default star map: Solar System Scope, CC BY 4.0. @see https://www.solarsystemscope.com/textures/
   *
   */
  globeConfig: {
    /** @type {import("vue").PropType<import("@eox/map").GlobeConfig>} */
    type: Object,
    default: () => ({
      terrain: true,
      useHighLOD: false,
      atmosphere: false,
      stars: true,
    }),
  },
  /** Grid position of the floating button toolbar. `x` accepts responsive `"mobile/tablet/desktop"` column notation. */
  btnsPosition: {
    type: /** @type {import("vue").PropType<{ x: string | number; y: number; gap: number }>} */ (
      Object
    ),
    default: () => ({
      x: "12/9/10",
      y: 1,
      gap: 16,
    }),
  },
  /** Toolbar feature flags; set any flag to `false` to hide the corresponding button. */
  btns: {
    type:
      /**
       * @type {import("vue").PropType<{
       * enableExportMap?: boolean;
       * enableChangeProjection?: boolean;
       * enableBackToPOIs?: boolean;
       * enableSearch?: boolean;
       * searchParams?: object;
       * enableZoom?: boolean;
       * enableMosaic?: boolean;
       * enableFeedback?: boolean;
       * enableGeolocation?: boolean;
       * geolocationOptions?: object;
       * enableCompareIndicators?: boolean | {
       *   compareTemplate?:string;
       *   fallbackTemplate?:string;
       *   itemFilterConfig?:InstanceType<import("../EodashItemFilter.vue").default>["$props"]
       * };
       * }> } */ (Object),
    default: () => ({
      enableExportMap: true,
      enableChangeProjection: true,
      enableCompareIndicators: true,
      enableBackToPOIs: true,
      enableSearch: true,
      enableZoom: true,
      enableMosaic: true,
      enableFeedback: true,
      enableGeolocation: true,
      geolocationOptions: {
        style: {
          "circle-radius": 12,
          "circle-fill-color": "red",
          "circle-stroke-color": "white",
          "circle-stroke-width": 3,
        },
      },
      searchParams: {},
    }),
  },
  /**
   * Projections offered in the map's projection menu, in menu order. Each entry is:
   * - an EPSG code, e.g. `"EPSG:4326"`
   * - a proj4 definition `{ name, def, extent? }`. With `extent`, picking it while the map
   *   shows a spot outside the extent fits the map to the extent instead of keeping the view.
   * - `"globe"` for the 3D globe.
   * - any of the above wrapped as `{ projection, icon }`, where `icon` is an `@mdi/js` path
   *   shown in the menu and on the button while that projection is active.
   *
   * The selected collection's own projection is added and marked in the menu.
   * The user's pick is kept across indicator changes.
   *
   * @example
   * [
   *   "EPSG:3857",
   *   {
   *     projection: { name: "EPSG:5041", def: "+proj=stere +lat_0=90 ...", extent: [...] },
   *     icon: mdiEarthArrowUp,
   *   },
   *   { projection: "globe", icon: mdiEarth },
   * ]
   */
  projections: {
    /** @type {import("vue").PropType<(import("@eodash/stac").Projection | { projection: import("@eodash/stac").Projection; icon?: string })[]>} */
    type: Array,
    default: () => [
      "EPSG:3857",
      "EPSG:4326",
      { projection: "globe", icon: mdiEarth },
    ],
  },
});

// Responsive positioning logic
const { width } = useDisplay();

/**
 * Parse responsive string values (e.g., "1/5/10") into values for different screen sizes
 * Breakpoints: [0, 960, 1920] based on properties passed to eox-layout in DashboardLayout.vue
 * @param {string | number} value
 * @returns {number}
 */
const parseResponsiveValue = (value) => {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    const parts = value.split("/");
    const currentWidth = width.value;

    if (currentWidth < 960) {
      return parseInt(parts[0]) || 1;
    } else if (currentWidth < 1920) {
      return parseInt(parts[1] || parts[0]) || 1;
    } else {
      return parseInt(parts[2] || parts[1] || parts[0]) || 1;
    }
  }
  return 1;
};

const responsiveX = computed(() => parseResponsiveValue(props.btnsPosition.x));
const responsiveY = computed(() => parseResponsiveValue(props.btnsPosition.y));
const btnsProps = computed(() => ({
  exportMap: props.btns.enableExportMap ?? true,
  changeProjection: props.btns.enableChangeProjection ?? true,
  compareIndicators: props.btns.enableCompareIndicators ?? true,
  backToPOIs: props.btns.enableBackToPOIs ?? true,
  enableSearch: props.btns.enableSearch ?? true,
  enableZoom: props.btns.enableZoom ?? true,
  enableMosaic: props.btns.enableMosaic ?? true,
  enableFeedback: props.btns.enableFeedback ?? true,
  enableGeolocation: props.btns.enableGeolocation ?? true,
  geolocationOptions: props.btns.geolocationOptions ?? {},
  searchParams: props.btns.searchParams,
}));

/**
 * Projection menu entries `{ projection, icon? }`, keyed by projection code (`"globe"` for the
 * 3D globe). Keyed so the collection's own projection is listed once.
 */
const projectionOptions = computed(() => {
  const options = Object.fromEntries(
    props.projections.map((entry) => {
      const option =
        typeof entry === "object" && "projection" in entry
          ? entry
          : { projection: entry };
      return [getProjectionCode(option.projection), option];
    }),
  );
  // a configured entry keeps its icon and definition
  const native = availableMapProjection.value;
  if (native) options[native] ??= { projection: native };
  return options;
});

const enableGlobe = "globe" in projectionOptions.value;
if (enableGlobe) {
  await import("@eox/map/src/plugins/globe");
}
// A template switch mounts a new map in 2D: start in 2D, then re-enter the
// globe once the layers are set, so the 2D base layers are kept for the exit.
const reenterGlobe = isGlobe.value && enableGlobe;
isGlobe.value = false;
// Prepare containers for scale line and cursor coordinates
const scaleLineRef = useTemplateRef("scale-line");
const cursorCoordsRef = useTemplateRef("cursor-coords");
const geoTarget = useTemplateRef("geoTarget");

/** @type {import("vue").Ref<Exclude<import("@/types").EodashStyleJson["tooltip"], undefined>>} */
const tooltipProperties = ref([]);
/** @type {import("vue").Ref<Exclude<import("@/types").EodashStyleJson["tooltip"], undefined>>} */
const compareTooltipProperties = ref([]);

const controls = computed(() => {
  const controlsObj = /** @type {import("@eox/map").ControlDictionary} */ ({
    Attribution: {
      collapsible: true,
    },
  });

  if (props.enableScaleLine && scaleLineRef.value) {
    controlsObj.ScaleLine = {
      target: scaleLineRef.value,
    };
  }

  if (props.enableCursorCoordinates && cursorCoordsRef.value) {
    controlsObj.MousePosition = {
      projection: "EPSG:4326",
      coordinateFormat: (c) => {
        if (!c) return "";
        const [lon, lat] = c;
        return `${Math.abs(lat).toFixed(3)} °${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(3)} °${lon >= 0 ? "E" : "W"}`;
      },
      target: cursorCoordsRef.value,
    };
  }

  if (btnsProps.value.enableGeolocation) {
    const geoOptions = {
      tracking: true,
      trackHeading: true,
      highAccuracy: true,
      trackAccuracy: true,
      ...btnsProps.value.geolocationOptions,
      target: geoTarget.value || undefined,
    };
    controlsObj.Geolocation = geoOptions;
  }

  return controlsObj;
});

// read at setup like the zoom: a URL restore can land before the map mounts
const initialCenter = toRaw(
  mapPosition.value.length ? mapPosition.value.slice(0, 2) : props.center,
);
const initialZoom = toRaw(mapPosition.value?.[2] ?? props.zoom);

const animationOptions = ref({
  duration: 0, // Initially set to 0 for an instant "jump"
  easing: inAndOut,
});

const eoxMap =
  /** @type {import("vue").TemplateRef<import("@eox/map").EOxMap>} */ (
    useTemplateRef("eoxMap")
  );
const compareMap =
  /** @type {import("vue").TemplateRef<import("@eox/map").EOxMap>} */ (
    useTemplateRef("compareMap")
  );

const { selectedCompareStac } = storeToRefs(useSTAcStore());
const showCompare = computed(() =>
  props.enableCompare && !!selectedCompareStac.value ? "" : "first",
);

// `sync` hands the compare map the main map's own View, and the compare map is
// only hidden on close, so main keeps the view the user was on.
watch(selectedCompareStac, (compare) => {
  if (compare && compareMap.value) {
    /** @type {any} */ (compareMap.value).sync = eoxMap.value;
  }
});

useHandleMapMoveEnd(eoxMap, mapPosition);

onMounted(async () => {
  if (!eoxMap.value) {
    console.error("EOxMap reference is not available on mounted.");
    return;
  }
  // assign map Element state to eox map
  mapEl.value = eoxMap.value;
  defaultBaseLayers.value = structuredClone(toRaw(props.baseLayers));
  shouldZoomToExtent.value = props.zoomToExtent;

  mapCompareEl.value = props.enableCompare ? compareMap.value : null;
  if (props.enableCompare) {
    // a compare collection is only ever chosen after this, so the compare map
    // opens on the configured background
    assignGroupLayers(compareMap.value, BASE_LAYERS_GROUP, props.baseLayers);
    useUpdateTooltipProperties(
      eodashCompareCollections,
      compareTooltipProperties,
      true,
    );
  }

  // After the initial mount and "jump", set the animation duration for subsequent flyTo calls
  nextTick(() => {
    animationOptions.value.duration = 1200;
  });

  // the URL restore can resolve either side of this mount, so the map renders
  // whatever is already selected
  const store = useSTAcStore();

  if (props.enableCompare && compareMap.value && store.selectedCompareStac) {
    /** @type {any} */ (compareMap.value).sync = eoxMap.value;
    await updateIndicatorLayers(compareMap.value, {
      readers: eodashCompareCollections,
      stac: store.selectedCompareStac,
      timeOrItem: store.selectedCompareItem ?? datetime.value,
      event: "compareLayers:updated",
    });
  }

  if (store.selectedStac) {
    await updateIndicatorLayers(eoxMap.value, {
      readers: eodashCollections,
      stac: store.selectedStac,
      timeOrItem: store.selectedItem ?? datetime.value,
      event: "layers:updated",
    });
  } else {
    assignGroupLayers(eoxMap.value, BASE_LAYERS_GROUP, props.baseLayers);
  }

  if (reenterGlobe) {
    selectMapProjection("globe");
  }
});

// sync map loading with the global loading state
useMapLoading(eoxMap, compareMap);

useUpdateTooltipProperties(eodashCollections, tooltipProperties);

const mainTooltipStyles = computed(() => ({
  visibility:
    tooltipProperties.value.length || !!tooltipAdapter.value
      ? "visible"
      : "hidden",
}));

const compareTooltipStyles = computed(() => ({
  visibility:
    compareTooltipProperties.value.length || !!tooltipAdapter.value
      ? "visible"
      : "hidden",
}));
/**
 * @param {"main" | "compare"} map
 **/
const tooltipPropertyTransform = (map) => {
  const tooltipProps =
    map === "main" ? tooltipProperties : compareTooltipProperties;
  const layerControlFormVal =
    map == "main" ? layerControlFormValue : layerControlFormValueCompare;
  /**
   * @param {{key:string; value:string}} param
   * @returns {{key:string; value?:string} | undefined}
   */
  return (param) => {
    /** @type {typeof tooltipProps.value} */
    const updatedProperties = JSON.parse(
      mustache.render(JSON.stringify(tooltipProps.value), {
        ...(layerControlFormVal.value ?? {}),
      }),
    );

    const tooltipProp = updatedProperties?.find(
      (prop) => prop.id === param.key,
    );
    if (!tooltipProp) {
      if (tooltipAdapter.value) {
        return tooltipAdapter.value(param, map);
      }
      return undefined;
    }
    if (typeof param.value === "object") {
      param.value = JSON.stringify(param.value);
    }
    if (!isNaN(Number(param.value))) {
      const decimals = !isNaN(Number(tooltipProp.decimals))
        ? Number(tooltipProp.decimals)
        : 4;
      param.value = Number(param.value).toFixed(decimals).toString();
    }
    return {
      key: tooltipProp.title || tooltipProp.id,
      value: tooltipProp.appendix
        ? `${param.value} ${tooltipProp.appendix}`
        : String(param.value),
    };
  };
};
const { mainRect } = useLayout();
const btnsTop = ref(0);
onMounted(() => {
  const eoDash = document.querySelector("eo-dash");
  btnsTop.value =
    (mainRect.value.top || eoDash?.getBoundingClientRect().top) ?? 0;
});
</script>

<style scoped>
.map-buttons-container {
  position: fixed;
  left: 0;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: repeat(12, 1fr);
  pointer-events: none;
  z-index: 1;
}

.map-buttons-container > * {
  pointer-events: auto;
}
</style>
