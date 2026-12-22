<template>
  <div ref="rootEl" class="d-flex flex-column fill-height bg-primary">
    <div
      class="d-flex flex-row align-center fill-height justify-space-between pa-1 ga-1 overflow-hidden"
    >
      <v-tooltip
        v-if="props.showIndicatorsBtn"
        :disabled="!activeIndicatorTitle"
        :text="indicatorTooltipText"
      >
        <template #activator="{ props: activatorProps }">
          <v-btn
            v-bind="activatorProps"
            color="secondary"
            class="text-none indicator-selector-btn"
            :append-icon="[props.indicatorBtnIcon]"
            :text="activeIndicatorTitle || props.indicatorBtnText"
            data-testid="indicator-selector-btn"
            @click="dialog = !dialog"
          >
          </v-btn>
        </template>
      </v-tooltip>
      <EodashLayoutSwitcher
        v-if="props.showLayoutSwitcher"
        :target="layoutTarget"
        :icon="layoutIcon"
      />
    </div>
    <PopUp
      v-model="dialog"
      :max-width="popupMaxWidth"
      :width="popupWidth"
      :max-height="popupMaxHeight"
      :height="popupHeight"
    >
      <EodashItemFilter
        class="pa-4"
        results-title=""
        v-bind="props.itemFilterConfig"
        @select="dialog = !dialog"
      />
    </PopUp>
  </div>
</template>

<script setup>
import PopUp from "^/PopUp.vue";
import EodashItemFilter from "^/EodashItemFilter.vue";
import EodashLayoutSwitcher from "^/EodashLayoutSwitcher.vue";
import { mdiFormatListBulleted, mdiViewDashboard } from "@mdi/js";
import { computed, onMounted, ref, watch } from "vue";
import { useTransparentPanel } from "@/composables";
import { useDisplay } from "vuetify";
import { useSTAcStore } from "@/store/stac";
import { indicator } from "@/store/states";
import { hasAutoOpened } from "@/utils/states";

const dialog = ref(false);

const { smAndDown } = useDisplay();
const popupWidth = computed(() => (smAndDown.value ? "95%" : "90%"));
const popupHeight = computed(() => (smAndDown.value ? "92%" : "90%"));
const popupMaxWidth = computed(() => (smAndDown.value ? "95vw" : "1400px"));
const popupMaxHeight = computed(() => (smAndDown.value ? "92vh" : "90vh"));

const props = defineProps({
  showIndicatorsBtn: {
    type: Boolean,
    default: true,
  },
  showLayoutSwitcher: {
    type: Boolean,
    default: true,
  },
  layoutTarget: {
    type: String,
    default: "lite",
  },
  // mdi/js icon
  layoutIcon: {
    type: String,
    default: mdiViewDashboard,
  },
  indicatorBtnText: {
    type: String,
    default: "Select indicator",
  },
  // mdi/js icon
  indicatorBtnIcon: {
    type: String,
    default: mdiFormatListBulleted,
  },
  itemFilterConfig: {
    /** @type {import("vue").PropType<InstanceType<import("./EodashItemFilter.vue").default>["$props"]>} */
    type: Object,
    default: () => {},
  },
  /**
   * Automatically open the indicator selection modal on initial startup when no indicator is active.
   */
  autoOpenModal: {
    type: Boolean,
    default: true,
  },
});
const rootEl = ref(null);
useTransparentPanel(rootEl);

const store = useSTAcStore();

const activeIndicatorTitle = computed(() => {
  if (props.itemFilterConfig?.enableCompare) {
    return store.selectedCompareStac?.title ?? "";
  }
  return store.selectedStac?.title ?? "";
});

const indicatorTooltipText = computed(() =>
  activeIndicatorTitle.value
    ? `${activeIndicatorTitle.value} — Change indicator`
    : "",
);

onMounted(() => {
  if (
    !props.autoOpenModal ||
    !props.showIndicatorsBtn ||
    props.itemFilterConfig?.enableCompare ||
    hasAutoOpened.value
  ) {
    return;
  }
  hasAutoOpened.value = true;

  const searchParams = new URLSearchParams(window.location.search);
  const hasUrlIndicator = Boolean(
    searchParams.get("indicator") || searchParams.get("poi"),
  );

  if (!store.selectedStac && !indicator.value && !hasUrlIndicator) {
    dialog.value = true;
  }
});

watch(
  () => store.selectedStac,
  (next) => {
    if (next && dialog.value) {
      dialog.value = false;
    }
  },
);
</script>
<style lang="scss" scoped>
.v-btn--size-default {
  --v-btn-height: 30px;
}

.indicator-selector-btn {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;

  :deep(.v-btn__content) {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }
}
</style>
