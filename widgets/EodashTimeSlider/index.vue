<template>
  <eox-timecontrol
    v-if="hasMultipleItems"
    :key="unref(mapEl)"
    ref="eoxTimecontrol"
    .for="mapEl"
    title-key="title"
    layer-id-key="collectionId"
    class="pa-4"
    .externalMapRendering="true"
    .animate="animate"
    .initDate="initDate"
    @select="onSelect"
    @eox:activity="onChildActivity"
  >
    <div class="d-flex g-10 align-center">
      <eox-timecontrol-date class="flex-grow-1"></eox-timecontrol-date>
      <eox-timecontrol-picker
        .range="false"
        .showDots="true"
        .showItems="true"
        .popup="true"
      ></eox-timecontrol-picker>

      <eox-itemfilter
        v-if="filters.length"
        class="mx-4"
        .inlineMode="true"
        :showResults="false"
        .filterProperties="filters"
        @filter="onFilter"
      ></eox-itemfilter>
      <eox-timecontrol-timelapse @export="onExport"></eox-timecontrol-timelapse>
    </div>

    <eox-timecontrol-timeline class="mt-2"></eox-timecontrol-timeline>
  </eox-timecontrol>
</template>
<script setup>
import { datetime, mapEl } from "@/store/states";
import { eodashCollections } from "@/store/stac";
import "@eox/timecontrol";
import "@eox/itemfilter";

import { computed, onMounted, ref, unref, useTemplateRef, watch } from "vue";
import { storeToRefs } from "pinia";
import { useSTAcStore } from "@/store/stac";
import { createAnimationLayers } from "./methods";
import { setDatetime } from "@/store/actions";
import { useEodashActivity } from "@/composables/useActivity";
import { filterTimeControlActivity } from "@/composables/useSelectionActivity";

const emitActivity = useEodashActivity();

/** @param {CustomEvent<{element?: string; action?: string}>} event */
const onChildActivity = (event) =>
  filterTimeControlActivity(event, ["select:slider", "select:timeline"]);
import {
  useInitMosaic,
  useScheduleMosaicUpdate,
  useMosaicState,
} from "@/eodashSTAC/mosaic";

const { animate, useMosaic, mosaicIndicators } = defineProps({
  filters: {
    /** @type {import("vue").PropType<import("@eox/itemfilter").EOxItemFilter["filterProperties"]>} */
    type: Array,
    default: () => [],
  },
  animate: {
    type: Boolean,
    default: true,
  },
  useMosaic: {
    type: Boolean,
    default: false,
  },
  mosaicIndicators: {
    /** @type {import("vue").PropType<string[]>} */
    type: Array,
    default: () => [],
  },
});

const timesliderEl = useTemplateRef("eoxTimecontrol");

const store = useSTAcStore();
const { selectedStac, stacEndpoint } = storeToRefs(store);

const DAY = 24 * 60 * 60 * 1000;
// datetime is the extent end, which can lie past the data
const latest = useMosaic
  ? (
      await eodashCollections
        .find((ec) => ec.id === selectedStac.value?.id)
        ?.getDates()
    )?.at(-1)
  : undefined;
const end = latest ?? new Date(new Date(datetime.value).getTime() + DAY);

const selectedRange = /** @type {import("vue").Ref<[string, string]>} */ (
  ref(
    [new Date(end.getTime() - (latest ? 2 : 1) * DAY), end].map((d) =>
      d.toISOString(),
    ),
  )
);

const seedDate = latest?.toISOString() ?? datetime.value;
const initDate = ref(seedDate ? [seedDate.split("T")[0]] : null);
watch(selectedStac, () => {
  initDate.value = datetime.value ? [datetime.value.split("T")[0]] : null;
});

/** @type {import("vue").Ref<import("@/types").ItemFilterFilters>} */
const currentFilters = ref({});

const hasMultipleItems = ref(false);

watch(
  () => [...eodashCollections],
  async (collections) => {
    const results = await Promise.all(
      collections.map(async (ec) => {
        const dates = await ec?.getDates?.();
        return dates && new Set(dates.map(Number)).size > 1;
      }),
    );
    hasMultipleItems.value = results.some(Boolean);
  },
  { immediate: true },
);

const { mosaicEndpoint } = useMosaicState();

const isMosaicEnabled = computed(() => useMosaic && !!mosaicEndpoint.value);

const scheduleMosaicUpdate = useScheduleMosaicUpdate();

useInitMosaic(
  useMosaic ? mosaicEndpoint.value : null,
  selectedRange,
  mosaicIndicators,
);

/** @param {Date | string} value */
const toIso = (value) =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

/**
 * Handles the selection event from the time control component.
 * It finds the closest item to the "from" selected date
 * and updates the global datetime state with that item's original date.
 *
 * @param {CustomEvent<import("./types").TimelineSelectionEventDetail> & {isUser?: boolean}} e
 */
const onSelect = async (e) => {
  const { selectedItems, date } = e.detail;
  const previousRange = selectedRange.value.map(toIso);
  /** @type {[string, string]} */
  const normalizedRange = [toIso(date[0]), toIso(date[1])];
  // Update the selected range with the new dates
  selectedRange.value = normalizedRange;

  // if mosaic is enabled, we don't need to find the closest item,
  // we just update the mosaic layer with the new time range and filters
  if (isMosaicEnabled.value) {
    scheduleMosaicUpdate(
      mosaicEndpoint.value,
      selectedRange.value,
      currentFilters.value,
    );
    if (
      e.isUser === true &&
      (normalizedRange.length !== previousRange.length ||
        normalizedRange.some((value, i) => value !== previousRange[i]))
    ) {
      emitActivity(
        "mosaic-range-change",
        {
          source: "time-slider",
          range: [...normalizedRange],
          previousRange,
          filters: currentFilters.value,
          collectionId: selectedStac.value?.id,
        },
        e,
      );
    }
    return;
  }

  const allItems = Object.keys(selectedItems ?? {}).flatMap(
    (id) => selectedItems[id],
  );
  if (!allItems.length) {
    return;
  }
  const [from, _to] = date;
  const fromDate = new Date(from).getTime();

  const closestItem = allItems.reduce((prev, curr) => {
    const prevDiff = Math.abs(new Date(prev.originalDate).getTime() - fromDate);
    const currDiff = Math.abs(new Date(curr.originalDate).getTime() - fromDate);
    return currDiff < prevDiff ? curr : prev;
  });

  if (!closestItem) {
    return;
  }
  const previousDatetime = datetime.value;
  const selectedDatetime = closestItem.originalDate;
  await setDatetime(selectedDatetime);
  if (e.isUser === true && selectedDatetime !== previousDatetime) {
    emitActivity(
      "date-change",
      {
        source: "time-slider",
        datetime: selectedDatetime,
        previousDatetime,
        collectionId: selectedStac.value?.id,
        itemId: closestItem.itemId,
      },
      e,
    );
  }
};

/**
 * Handles filter changes from eox-itemfilter (e.g. cloud cover slider).
 * Updates the mosaic layer with the new filter state.
 *
 * @param {CustomEvent<import("./types").ItemFilterEventDetail>} e
 */
const onFilter = (e) => {
  if (!isMosaicEnabled.value) return;
  const { filters } = e.detail;
  currentFilters.value = filters;
  scheduleMosaicUpdate(mosaicEndpoint.value, selectedRange.value, filters);
};

/**
 *
 * @param {CustomEvent<import("./types").TimelineExportEventDetail>} evt
 */
const onExport = async (evt) => {
  const { generate, selectedRangeItems, filters } = evt.detail;

  if (!stacEndpoint.value) {
    return;
  }

  const mapLayers = await createAnimationLayers(
    selectedRange.value,
    selectedRangeItems,
    selectedStac,
    filters,
  );

  if (!mapLayers?.length) {
    console.warn("[eodash] No map layers generated for the animation.");
    return;
  }

  generate({
    mapLayers,
  });
};

onMounted(() => {
  const parentDiv = timesliderEl.value?.parentElement;
  const layoutItem = parentDiv?.parentElement;
  if (parentDiv && layoutItem && animate) {
    parentDiv.style.overflow = "visible";
    layoutItem.style.overflow = "visible";
  }
});
</script>
<style scoped>
eox-itemfilter {
  --inline-container-height: 40px;
}
</style>
