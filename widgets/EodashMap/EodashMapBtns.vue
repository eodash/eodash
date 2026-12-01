<template>
  <div ref="rootRef" class="map-buttons-wrapper">
    <div
      class="map-buttons d-flex align-end"
      :class="
        smAndDown ? 'flex-column' : 'flex-row flex-wrap-reverse justify-end'
      "
    >
      <button
        v-if="enableZoom && !isGlobe"
        class="primary small circle small-elevate"
        @click="onMapZoomIn"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="mdiPlus"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">Zoom in</div>
      </button>
      <button
        v-if="enableZoom && !isGlobe"
        class="primary small circle small-elevate"
        @click="onMapZoomOut"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="mdiMinus"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">Zoom out</div>
      </button>
      <button
        v-if="exportMap"
        class="primary small circle small-elevate"
        @click="showMapState = !showMapState"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="mdiMapPlus"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">
          Extract storytelling configuration
        </div>
      </button>

      <button
        v-if="changeProjection && !!availableMapProjection"
        class="primary small circle small-elevate"
        @click="changeMapProjection(availableMapProjection)"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="mdiEarthBox"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">
          Change map projection
        </div>
      </button>
      <button
        v-if="(compareIndicators || isInCompareMode) && !isGlobe"
        class="primary small circle small-elevate"
        @click="onCompareClick(compareIndicators)"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="compareIcon"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">
          {{ isInCompareMode ? "Close comparison" : "Compare mode" }}
        </div>
      </button>
      <button
        v-if="enableGlobe && !isInCompareMode"
        class="primary small circle small-elevate"
        @click="switchGlobe"
      >
        <i class="small"
          ><svg viewBox="0 0 24 24">
            <path :d="mdiEarth" />
          </svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">
          {{ isGlobe ? "switch to 2D" : "switch to 3D" }}
        </div>
      </button>
      <button
        v-if="enableFeedback && eodash?.brand?.feedback"
        class="primary small circle small-elevate"
        @click="showFeedback = !showFeedback"
      >
        <i class="small"
          ><svg viewBox="0 0 24 24">
            <path :d="mdiMessageQuestion" />
          </svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">Provide Feedback</div>
      </button>
      <div
        v-if="showFeedback && enableFeedback && eodash?.brand?.feedback"
        class="feedback-container small-elevate"
      >
        <eox-feedback
          :endpoint="eodash?.brand?.feedback?.endpoint"
          .schema="eodash?.brand?.feedback?.schema"
          @close="showFeedback = false"
        ></eox-feedback>
      </div>
      <button
        v-if="mapEl && !isGlobe && enableSearch"
        class="primary small circle small-elevate"
      >
        <eox-geosearch
          :for="mapEl"
          :endpoint="opencageUrl"
          :params="searchParams"
          class="geosearch-detached"
          label="Search"
          small
          button
          list-direction="left"
          results-direction="up"
          tooltip="Search"
          :tooltip-direction="smAndDown ? 'left' : 'top'"
        ></eox-geosearch>
      </button>
      <button
        v-if="enableGeolocation"
        class="primary small circle small-elevate"
        @click="onGeolocationClick"
      >
        <i class="small">
          <svg viewBox="0 0 24 24"><path :d="mdiCrosshairsGps"></path></svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">
          Show your location
        </div>
      </button>
      <button
        v-if="backToPOIs && (poi || comparePoi)"
        class="primary small circle small-elevate"
        @click="loadPOiIndicator()"
      >
        <i class="small">
          <svg viewBox="0 0 24 24">
            <path :d="mdiStarFourPointsCircleOutline"></path>
          </svg>
        </i>
        <div class="tooltip" :class="{ left: smAndDown }">Back to POIs</div>
      </button>
    </div>
    <ExportState v-if="exportMap" v-model="showMapState" />
    <PopUp
      v-model="showCompareIndicators"
      :maxWidth="popupWidth"
      :width="popupWidth"
      :max-height="popupHeight"
      :height="popupHeight"
    >
      <EodashItemFilter
        v-bind="itemFilterConfig"
        :enableCompare="true"
        @select="onSelectCompareIndicator(compareIndicators)"
      />
    </PopUp>
    <v-alert
      v-if="showMosaicHint"
      class="mosaic-hint pa-2"
      color="secondary"
      type="info"
      variant="elevated"
      density="compact"
      elevation="4"
    >
      <template v-if="showItemViewHint">
        Viewing individual item —
        <a class="mosaic-hint-link" @click.prevent="returnToOverview.emit()">
          Back to overview
        </a>
      </template>
      <template v-else-if="showZoomHint">Zoom in to explore the data</template>
      <template v-else-if="showNoDataHint">
        No data here - pan or change filters
      </template>
    </v-alert>
  </div>
</template>
<script setup>
import { useTransparentPanel, useEodash } from "@/composables";
import { changeMapProjection } from "@/store/actions";
import {
  activeTemplate,
  availableMapProjection,
  compareIndicator,
  comparePoi,
  isGlobe,
  mapEl,
  mapPosition,
  poi,
} from "@/store/states";
import { useMosaicState, normalizeGlobeZoom } from "@/eodashSTAC/mosaic";
import {
  mdiCompare,
  mdiCompareRemove,
  mdiEarthBox,
  mdiMapPlus,
  mdiMinus,
  mdiPlus,
  mdiStarFourPointsCircleOutline,
  mdiEarth,
  mdiMessageQuestion,
  mdiCrosshairsGps,
} from "@mdi/js";
import ExportState from "^/ExportState.vue";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useSTAcStore } from "@/store/stac";
import PopUp from "^/PopUp.vue";
import EodashItemFilter from "^/EodashItemFilter.vue";
import { useDisplay } from "vuetify";
import { loadPOiIndicator } from "^/EodashProcess/methods/handling";
import {
  onCompareClick,
  onSelectCompareIndicator,
  switchGlobe,
  onMapZoomOut,
  onMapZoomIn,
  showCompareIndicators,
  onGeolocationClick,
} from "./methods/btns";
import "@eox/geosearch";

if (!customElements.get("eox-feedback")) {
  await import("@eox/feedback");
}
const eodash = useEodash();

const {
  compareIndicators,
  changeProjection,
  exportMap,
  backToPOIs,
  enableSearch,
  enableZoom,
  searchParams,
  enableGlobe,
  enableFeedback,
  enableGeolocation,
} = defineProps({
  exportMap: {
    type: Boolean,
    default: true,
  },
  changeProjection: {
    type: Boolean,
    default: true,
  },
  compareIndicators: {
    /**
     * @type {import("vue").PropType<boolean | {
     * compareTemplate?:string;
     * fallbackTemplate?:string;
     * itemFilterConfig?:Partial<InstanceType<import("./EodashItemFilter.vue").default>["$props"]>
     * }> }
     */
    type: [Boolean, Object],
    default: true,
  },
  backToPOIs: {
    type: Boolean,
    default: true,
  },
  enableSearch: {
    type: Boolean,
    default: true,
  },
  searchParams: {
    type: [Boolean, Object],
    default: true,
  },
  enableZoom: {
    type: Boolean,
    default: true,
  },
  enableGlobe: {
    type: Boolean,
    default: true,
  },
  enableFeedback: {
    type: Boolean,
    default: true,
  },
  enableGeolocation: {
    type: Boolean,
    default: true,
  },
});

const { smAndDown } = useDisplay();
const popupWidth = computed(() => (smAndDown.value ? "80%" : "70%"));
const popupHeight = computed(() => (smAndDown.value ? "90%" : "70%"));

const { selectedCompareStac } = storeToRefs(useSTAcStore());
const showMapState = ref(false);
const showFeedback = ref(false);
const isInCompareMode = computed(
  () =>
    !!selectedCompareStac.value ||
    !!compareIndicator.value ||
    activeTemplate.value ===
      ((typeof compareIndicators === "object" &&
        compareIndicators?.compareTemplate) ||
        "compare"),
);
const compareIcon = computed(() =>
  isInCompareMode.value ? mdiCompareRemove : mdiCompare,
);
const itemFilterConfig = computed(() => {
  return {
    enableHighlighting: false,
    resultType: "cards",
    style: "--select-filter-max-items: 8",
    "filters-title": "Select an indicator to compare",
    subTitleProperty: "subtitle",
    imageProperty: "thumbnail",
    aggregateResults: "collection_group",
    "results-title": "",
    ...(typeof compareIndicators === "object" &&
      compareIndicators.itemFilterConfig),
  };
});

/** @type {import("vue").Ref<HTMLDivElement|null>} */
const rootRef = ref(null);

useTransparentPanel(rootRef);

const opencageApiKey = process.env.EODASH_OPENCAGE || "NO_KEY_FOUND";
const opencageUrl = `https://api.opencagedata.com/geocode/v1/json?key=${opencageApiKey}`;

const {
  latestLayer,
  isItemView,
  visibilityThreshold,
  returnToOverview,
  hasDataInView,
} = useMosaicState();

const showItemViewHint = computed(
  () => isItemView.value && !!latestLayer.value,
);

const showZoomHint = computed(() => {
  if (!latestLayer.value || isItemView.value) return false;
  const rawZ = mapPosition.value?.[2] ?? 4;
  return normalizeGlobeZoom(rawZ) < visibilityThreshold.value;
});

const showNoDataHint = computed(
  () => !!latestLayer.value && !isItemView.value && !hasDataInView.value,
);

const showMosaicHint = computed(
  () => showItemViewHint.value || showZoomHint.value || showNoDataHint.value,
);
</script>

<style scoped>
@import url("@eox/ui/style.css");
/* Make sure panel does pass click event through */
.map-buttons-wrapper,
.map-buttons {
  pointer-events: none !important;
  gap: 6px;
}

.map-buttons button {
  pointer-events: auto !important;
  margin: 0;
  background-color: var(--primary);
}

.feedback-container {
  position: absolute;
  right: 70px;
  bottom: 0;
  pointer-events: auto;
  z-index: 20;
  border-radius: 8px;
  min-width: 300px;
}

/* Make sure buttons have pointer event */
.geosearch-detached {
  pointer-events: auto !important;
}

.mosaic-hint {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  opacity: 0.8;
  border-radius: 8px;
  pointer-events: auto;
}

.mosaic-hint-link {
  color: inherit;
  cursor: pointer;
  text-decoration: underline;
  pointer-events: auto;
}
</style>
