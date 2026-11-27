<template>
  <eox-itemfilter
    v-bind="config"
    ref="eoxItemFilter"
    class="fill-height"
    style="overflow: auto; --background-color: none"
    .items="items"
    @select="onSelect"
    @eox:activity="onActivity"
  >
    <h4 slot="filterstitle" style="margin: 14px 8px">{{ filtersTitle }}</h4>
    <h4 slot="resultstitle" style="margin: 14px 8px">{{ resultsTitle }}</h4>
  </eox-itemfilter>
</template>
<script setup>
import { useSTAcStore } from "@/store/stac";
import { useSelectionActivity } from "@/composables/useSelectionActivity";
import { isFirstLoad } from "@/utils/states";
import { poi, datetime } from "@/store/states";
import { computed, ref } from "vue";

if (!customElements.get("eox-itemfilter")) {
  await import("@eox/itemfilter");
}

const store = useSTAcStore();
const emit = defineEmits(["select"]);
const items = store.isApi
  ? store.stac
  : store.stac?.filter((item) => item.rel === "child");
const props = defineProps({
  enableCompare: {
    type: Boolean,
    default: false,
  },
  filtersTitle: {
    type: String,
    default: "Indicators",
  },
  resultsTitle: {
    type: String,
    default: "Results",
  },
  titleProperty: {
    type: String,
    default: "title",
  },
  aggregateResults: {
    type: String,
    default: undefined,
  },
  imageProperty: {
    type: String,
    default: "",
  },
  subTitleProperty: {
    type: String,
    default: "",
  },
  resultType: {
    type: String,
    default: "",
  },
  cssVars: {
    type: [String, Object],
    default: "",
  },
  enableHighlighting: { type: Boolean, default: true },
  expandMultipleFilters: { type: Boolean, default: true },
  expandMultipleResults: { type: Boolean, default: true },
  styleOverride: { type: String, default: "" },
  filterProperties: {
    /** @type {import("vue").PropType<{
     * keys:string[];
     * title:string;
     * type:string;
     * expanded?:boolean
     * }[]> }*/
    type: Array,
    default: () => [
      {
        keys: ["title", "themes", "description"],
        title: "Search by name or description",
        type: "text",
        expanded: true,
      },
      {
        key: "themes",
        title: "Filter by theme",
        type: "multiselect",
        expanded: true,
      },
    ],
  },
});
/**
 *
 * @param  {Function} loader Function to load the item
 * @param {Function} reset Function to reset the selection
 * @param {boolean} [clearDatetime] a main pick opens on its own latest date; a compare pick keeps the current one
 */
const createSelect = (loader, reset, clearDatetime = false) => {
  /**
   * @param {import("@eodash/stac").STACLink | import("@eodash/stac").STACCollection} item
   */
  return async (item) => {
    if (item) {
      if (isFirstLoad.value) {
        // prevent the map from jumping to the initial position
        isFirstLoad.value = false;
      }
      const href = /** @type {string} */ (store.isApi ? item.id : item.href);
      const previousDatetime = datetime.value;
      if (clearDatetime) {
        datetime.value = "";
      }
      emit("select", item);
      await loader(href)?.catch(() => {
        datetime.value = previousDatetime;
      });
    } else {
      reset();
    }
  };
};
const selectIndicator = createSelect(
  store.loadSelectedSTAC,
  () => {
    store.selectedStac = null;
    poi.value = "";
  },
  true,
);
const selectCompareIndicator = createSelect(
  store.loadSelectedCompareSTAC,
  store.resetSelectedCompareSTAC,
);
const { select: reportSelection, onActivity } = useSelectionActivity(
  "indicator-change",
  () => (props.enableCompare ? "compare" : "primary"),
);
/** @param {CustomEvent<import('@eodash/stac').STACLink>} evt */
const onSelect = async (evt) => {
  const item = evt.detail;
  reportSelection(evt, item);
  if (props.enableCompare) {
    selectCompareIndicator(item);
  } else {
    selectIndicator(item);
  }
};
const config = computed(() => ({
  titleProperty: props.titleProperty,
  enableHighlighting: props.enableHighlighting,
  expandMultipleFilters: props.expandMultipleFilters,
  expandMultipleResults: props.expandMultipleResults,
  subTitleProperty: props.subTitleProperty,
  resultType: props.resultType,
  imageProperty: props.imageProperty,
  aggregateResults: props.aggregateResults,
  style: props.cssVars,
  filterProperties: props.filterProperties,
  styleOverride: props.styleOverride,
}));
/** @type {import("vue").Ref<HTMLElement & Record<string,any> | null>} */
const eoxItemFilter = ref(null);
</script>
<style scoped>
eox-itemfilter {
  --form-flex-direction: row;
}
@media (max-width: 768px) {
  eox-itemfilter {
    --form-flex-direction: column;
  }
}
</style>
