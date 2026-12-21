<template>
  <div
    ref="rootRef"
    class="map-buttons d-flex flex-column align-end"
    @eox:activity="enrichChildActivity"
  >
    <button
      v-if="enableZoom"
      class="primary small circle small-elevate"
      @click="onMapZoomIn"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="mdiPlus"></path></svg>
      </i>
      <div class="tooltip left">Zoom in</div>
    </button>
    <button
      v-if="enableZoom"
      class="primary small circle small-elevate"
      @click="onMapZoomOut"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="mdiMinus"></path></svg>
      </i>
      <div class="tooltip left">Zoom out</div>
    </button>
    <button
      v-if="exportMap"
      class="primary small circle small-elevate"
      @click="toggleMapState"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="mdiMapPlus"></path></svg>
      </i>
      <div class="tooltip left">Extract storytelling configuration</div>
    </button>
    <ExportState v-if="exportMap" v-model="showMapState" />

    <button
      v-if="changeProjection && !!availableMapProjection && !isGlobe"
      class="primary small circle small-elevate"
      @click="changeMapProjection(availableMapProjection)"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="mdiEarthBox"></path></svg>
      </i>
      <div class="tooltip left">Change map projection</div>
    </button>
    <button
      v-if="compareIndicators || isInCompareMode"
      class="primary small circle small-elevate"
      @click="openCompare"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="compareIcon"></path></svg>
      </i>
      <div class="tooltip left">
        {{ isInCompareMode ? "Close comparison" : "Compare mode" }}
      </div>
    </button>
    <button
      v-if="enableGlobe"
      class="primary small circle small-elevate"
      @click="switchGlobe"
    >
      <i class="small"
        ><svg viewBox="0 0 24 24">
          <path :d="mdiEarth" />
        </svg>
      </i>
      <div class="tooltip left">
        {{ isGlobe ? "switch to 2D" : "switch to 3D" }}
      </div>
    </button>
    <button
      v-if="enableFeedback && eodash?.brand?.feedback"
      class="primary small circle small-elevate"
      @click="toggleFeedback"
    >
      <i class="small"
        ><svg viewBox="0 0 24 24">
          <path :d="mdiMessageQuestion" />
        </svg>
      </i>
      <div class="tooltip left">Provide Feedback</div>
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
      v-if="mapEl && enableSearch"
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
        results-direction="down"
        tooltip="Search"
        tooltip-direction="left"
      ></eox-geosearch>
    </button>
    <button
      v-if="enableGeolocation && !isGlobe"
      class="primary small circle small-elevate"
      @click="onGeolocationClick"
    >
      <i class="small">
        <svg viewBox="0 0 24 24"><path :d="mdiCrosshairsGps"></path></svg>
      </i>
      <div class="tooltip left">Show your location</div>
    </button>
    <button
      v-if="backToPOIs && (poi || comparePoi)"
      class="primary small circle small-elevate"
      @click="backToPois"
    >
      <i class="small">
        <svg viewBox="0 0 24 24">
          <path :d="mdiStarFourPointsCircleOutline"></path>
        </svg>
      </i>
      <div class="tooltip left">Back to POIs</div>
    </button>
    <PopUp
      v-model="showCompareIndicators"
      context="compare"
      :max-width="popupMaxWidth"
      :width="popupWidth"
      :max-height="popupMaxHeight"
      :height="popupHeight"
    >
      <EodashItemFilter
        v-bind="itemFilterConfig"
        :enableCompare="true"
        @select="handleSelectCompareIndicator"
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
import {
  useEodashActivity,
  enrichChildActivity,
} from "@/composables/useActivity";
import { changeMapProjection } from "@/store/actions";
import {
  activeTemplate,
  availableMapProjection,
  compareIndicator,
  comparePoi,
  isGlobe,
  mapEl,
  mapCompareEl,
  mapPosition,
  poi,
} from "@/store/states";
import { useMosaicState } from "@/eodashSTAC/mosaic";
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
const popupWidth = computed(() => (smAndDown.value ? "95%" : "90%"));
const popupHeight = computed(() => (smAndDown.value ? "92%" : "90%"));
const popupMaxWidth = computed(() => (smAndDown.value ? "95vw" : "1400px"));
const popupMaxHeight = computed(() => (smAndDown.value ? "92vh" : "90vh"));

const { selectedCompareStac } = storeToRefs(useSTAcStore());
const showMapState = ref(false);
const showFeedback = ref(false);
const emitActivity = useEodashActivity();

/** @param {Event} event */
const backToPois = (event) => {
  const previousPoi = poi.value;
  const previousComparePoi = comparePoi.value;
  loadPOiIndicator();
  if (previousPoi) {
    emitActivity(
      "poi-change",
      { poi: null, previousPoi, mapId: mapEl.value?.id },
      event,
      "primary",
    );
  }
  if (previousComparePoi) {
    emitActivity(
      "poi-change",
      {
        poi: null,
        previousPoi: previousComparePoi,
        mapId: mapCompareEl.value?.id,
      },
      event,
      "compare",
    );
  }
};

/**
 * @param {string} id
 * @param {Event} event
 * @param {import("@/composables/useActivity").ActivityContext} [context]
 */
const reportPanelOpened = (id, event, context = "primary") => {
  const mapElement = context === "compare" ? mapCompareEl.value : mapEl.value;
  emitActivity(
    "map-button-open",
    { id, mapId: mapElement?.id },
    event,
    context,
  );
};
/** @param {Event} event */
const toggleMapState = (event) => {
  showMapState.value = !showMapState.value;
  if (showMapState.value) reportPanelOpened("export-map", event);
};
/** @param {Event} event */
const toggleFeedback = (event) => {
  showFeedback.value = !showFeedback.value;
  if (showFeedback.value) reportPanelOpened("feedback", event);
};
/** @param {Event} [event] */
const handleSelectCompareIndicator = (event) => {
  const previousTemplate = activeTemplate.value;
  onSelectCompareIndicator(compareIndicators);
  if (previousTemplate !== activeTemplate.value) {
    emitActivity(
      "template-change",
      {
        template: activeTemplate.value,
        previousTemplate,
      },
      event,
      "compare",
    );
  }
};
/** @param {Event} event */
const openCompare = (event) => {
  const previousTemplate = activeTemplate.value;
  const previousCompareIndicator = compareIndicator.value;
  const wasInCompareMode = isInCompareMode.value;
  onCompareClick(compareIndicators);
  if (wasInCompareMode && previousCompareIndicator) {
    emitActivity(
      "indicator-change",
      {
        id: null,
        href: null,
        title: null,
        collection: null,
        indicator: null,
        poi: null,
      },
      event,
      "compare",
    );
  }
  if (previousTemplate !== activeTemplate.value) {
    emitActivity(
      "template-change",
      {
        template: activeTemplate.value,
        previousTemplate,
      },
      event,
      "primary",
    );
  }
  if (showCompareIndicators.value)
    reportPanelOpened("compare-indicators", event, "compare");
};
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
  return (mapPosition.value?.[2] ?? 4) < visibilityThreshold.value;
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
.map-buttons {
  pointer-events: none !important;
}

.map-buttons button {
  pointer-events: auto !important;
  margin-bottom: 5px;
  background-color: var(--primary);
}

.feedback-container {
  position: absolute;
  right: 70px;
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
