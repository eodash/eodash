<template>
  <v-main
    ref="mainRef"
    class="overflow-hidden pa-0"
    :style="{ '--eodash-mobile-bottom-offset': mobileBottomOffsetPx }"
  >
    <Suspense suspensible>
      <component
        :is="bgWidget.component"
        v-if="bgWidget?.component"
        id="bg-widget"
        :key="bgWidget.id"
        v-bind="bgWidget.props"
      ></component>
    </Suspense>

    <template v-for="(importedWidget, idx) in importedWidgets" :key="idx">
      <div
        v-if="
          importedWidget.value.component && isToolsWidget(importedWidget.value)
        "
        class="mobile-tools-bar rounded-lg elevation-4"
        :class="{ 'is-secondary-tools': getToolsOrderIndex(idx) > 0 }"
      >
        <Suspense suspensible>
          <component
            :is="importedWidget.value.component"
            :key="importedWidget.value.id"
            v-bind="importedWidget.value.props"
          />
        </Suspense>
      </div>

      <div
        v-else-if="
          importedWidget.value.component &&
          isDatePickerWidget(importedWidget.value)
        "
        class="mobile-datepicker-bar"
      >
        <Suspense suspensible>
          <component
            :is="importedWidget.value.component"
            :key="importedWidget.value.id"
            v-bind="importedWidget.value.props"
          />
        </Suspense>
      </div>

      <div
        v-else-if="importedWidget.value.component"
        v-show="activeIdx === idx"
        id="overlay"
        class="panel bg-surface flex-column rounded-lg overflow-hidden"
      >
        <div
          class="panel-header d-flex align-center justify-space-between px-4 py-1 border-b flex-shrink-0"
        >
          <span class="text-subtitle-2 font-weight-medium">{{
            getMobileSheetTitle(importedWidget.value, hasCompareWidgets)
          }}</span>
          <v-btn
            icon
            variant="text"
            size="small"
            density="comfortable"
            aria-label="Close panel"
            @click="activeIdx = -1"
          >
            <v-icon :icon="[mdiClose]" />
          </v-btn>
        </div>
        <Suspense suspensible>
          <div
            v-show="activeIdx === idx"
            class="component-container d-flex flex-column flex-grow-1 overflow-y-auto"
          >
            <component
              :is="importedWidget.value.component"
              :key="importedWidget.value.id"
              v-bind="importedWidget.value.props"
            />
          </div>
        </Suspense>
      </div>
    </template>

    <v-sheet
      v-if="tabWidgets.length"
      tag="nav"
      rounded="lg"
      class="tabbed tabs bg-surface d-flex align-center pa-1 ga-1"
    >
      <v-btn
        v-for="{ widget, idx } in tabWidgets"
        :key="idx"
        size="small"
        rounded="lg"
        :variant="activeIdx === idx ? 'tonal' : 'text'"
        :color="activeIdx === idx ? 'primary' : undefined"
        class="text-none flex-shrink-0"
        :class="{ active: activeIdx === idx }"
        :title="getMobileSheetTitle(widget.value, hasCompareWidgets)"
        :aria-label="getMobileSheetTitle(widget.value, hasCompareWidgets)"
        @click="activeIdx = activeIdx === idx ? -1 : idx"
      >
        <v-icon
          v-if="getTabIcon(widget.value)"
          :icon="[getTabIcon(widget.value)]"
          size="16"
          :class="{
            'mr-1':
              tabWidgets.length <= 4 ||
              activeIdx === idx ||
              !getTabIcon(widget.value),
          }"
        />
        <span
          v-if="
            tabWidgets.length <= 4 ||
            activeIdx === idx ||
            !getTabIcon(widget.value)
          "
          >{{ getMobileTabLabel(widget.value, hasCompareWidgets) }}</span
        >
        <v-badge
          v-if="hasCompareWidgets"
          :content="isCompareWidget(widget.value) ? '2' : '1'"
          color="primary"
          inline
          class="ml-1"
        />
      </v-btn>
    </v-sheet>
  </v-main>
</template>
<script setup>
import { mdiClose } from "@mdi/js";
import { useDefineTemplate } from "@/composables/DefineTemplate";
import {
  getMobileSheetTitle,
  getMobileTabLabel,
  getTabIcon,
  isCompareWidget,
  isDatePickerWidget,
  isToolsWidget,
} from "@/utils/mobileLayout";
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  unref,
  useTemplateRef,
  watch,
} from "vue";
import { useLayout } from "vuetify";

const { bgWidget, importedWidgets } = useDefineTemplate();
const { mainRect } = useLayout();

const mainRef = useTemplateRef("mainRef");
const activeIdx = ref(-1);
const mobileDatePickerHeight = ref(0);

const mainRectTopPx = computed(() => `${mainRect.value.top}px`);
const mainRectBottomPx = computed(() => `${mainRect.value.bottom}px`);

/** @param {import("@/composables/DefineWidgets").DefinedWidget} w */
const isMobileSheetWidget = (w) => !isToolsWidget(w) && !isDatePickerWidget(w);

const widgetsList = computed(() => unref(importedWidgets));

const toolsWidgetIndices = computed(() =>
  widgetsList.value
    .map((widget, idx) => ({ widget, idx }))
    .filter(
      ({ widget }) => widget.value.component && isToolsWidget(widget.value),
    )
    .map(({ idx }) => idx),
);

/** @param {number} widgetIdx */
const getToolsOrderIndex = (widgetIdx) =>
  toolsWidgetIndices.value.indexOf(widgetIdx);

const tabWidgets = computed(() =>
  widgetsList.value
    .map((widget, idx) => ({ widget, idx }))
    .filter(
      ({ widget }) =>
        widget.value.component && isMobileSheetWidget(widget.value),
    ),
);

const hasCompareWidgets = computed(() =>
  widgetsList.value.some((w) => w.value.component && isCompareWidget(w.value)),
);

const panelTopOffset = computed(() => {
  const count = toolsWidgetIndices.value.length;
  if (count === 0) return "8px";
  if (count === 1) return "60px";
  return `${8 + count * 48 + 4}px`;
});

const MOBILE_BASE_BOTTOM = 22;

const mobileTabsBottomOffset = computed(() =>
  mobileDatePickerHeight.value > 0
    ? `${MOBILE_BASE_BOTTOM + mobileDatePickerHeight.value + 6}px`
    : `${MOBILE_BASE_BOTTOM}px`,
);

const mobileBottomOffsetPx = computed(() => {
  const hasTabs = tabWidgets.value.length > 0;
  const dpHeight = mobileDatePickerHeight.value;
  if (hasTabs) {
    const tabsBottom =
      dpHeight > 0 ? MOBILE_BASE_BOTTOM + dpHeight + 6 : MOBILE_BASE_BOTTOM;
    return `${tabsBottom + 42 + 8}px`;
  }
  if (dpHeight > 0) {
    return `${MOBILE_BASE_BOTTOM + dpHeight + 8}px`;
  }
  return `${MOBILE_BASE_BOTTOM}px`;
});

/** @type {ResizeObserver | null} */
let datePickerResizeObserver = null;
/** @type {MutationObserver | null} */
let datePickerMutationObserver = null;

const disconnectDatePickerObservers = () => {
  datePickerResizeObserver?.disconnect();
  datePickerResizeObserver = null;
  datePickerMutationObserver?.disconnect();
  datePickerMutationObserver = null;
};

const syncDatePickerHeight = () => {
  const root = /** @type {HTMLElement | null} */ (
    /** @type {any} */ (mainRef.value)?.$el ?? null
  );
  if (!root) return;
  const barEl = /** @type {HTMLElement | null} */ (
    root.querySelector(".mobile-datepicker-bar")
  );
  const innerEl = /** @type {HTMLElement | null} */ (
    barEl?.querySelector(".datePicker") ?? panelElOrNull(barEl)
  );
  if (!innerEl || getComputedStyle(innerEl).display === "none") {
    mobileDatePickerHeight.value = 0;
    return;
  }
  mobileDatePickerHeight.value = Math.round(
    innerEl.getBoundingClientRect().height,
  );
};

/** @param {HTMLElement | null} el */
const panelElOrNull = (el) => el ?? null;

onMounted(() => {
  const root = /** @type {HTMLElement | null} */ (
    /** @type {any} */ (mainRef.value)?.$el ?? null
  );
  if (!root) return;

  const attachResizeTargets = () => {
    if (!datePickerResizeObserver) return;
    datePickerResizeObserver.disconnect();
    root
      .querySelectorAll(
        ".mobile-datepicker-bar, .mobile-datepicker-bar .datePicker",
      )
      .forEach((el) => datePickerResizeObserver?.observe(el));
    syncDatePickerHeight();
  };

  if (typeof ResizeObserver !== "undefined") {
    datePickerResizeObserver = new ResizeObserver(syncDatePickerHeight);
  }
  if (typeof MutationObserver !== "undefined") {
    datePickerMutationObserver = new MutationObserver(attachResizeTargets);
    datePickerMutationObserver.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  }
  attachResizeTargets();
});

watch(
  () => widgetsList.value.map((w) => w.value.component),
  () => {
    if (
      activeIdx.value >= 0 &&
      (!widgetsList.value[activeIdx.value]?.value.component ||
        !isMobileSheetWidget(widgetsList.value[activeIdx.value].value))
    ) {
      activeIdx.value = -1;
    }
  },
);

onBeforeUnmount(disconnectDatePickerObservers);
</script>
<style scoped>
@import url("@eox/ui/style.css");

#bg-widget {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.mobile-tools-bar {
  position: fixed;
  top: calc(v-bind("mainRectTopPx") + 8px);
  left: 12px;
  right: 12px;
  z-index: 4;
}

.mobile-tools-bar.is-secondary-tools {
  top: calc(v-bind("mainRectTopPx") + 56px);
}

.mobile-tools-bar :deep(.bg-primary) {
  border-radius: 8px;
}

.mobile-datepicker-bar {
  position: fixed;
  bottom: calc(v-bind("mainRectBottomPx") + 22px);
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100% - 16px);
  z-index: 10;
}

.panel {
  top: calc(v-bind("mainRectTopPx") + v-bind("panelTopOffset"));
  bottom: calc(v-bind("mainRectBottomPx") + v-bind("mobileBottomOffsetPx"));
  position: fixed;
  left: 10px;
  right: 10px;
  z-index: 5;
  display: flex;
}

.component-container {
  min-height: 0;
  -webkit-overflow-scrolling: touch;
}

.component-container > :not(style) {
  flex-shrink: 0;
}

.component-container > :deep(.eodash-process-container),
.component-container > :deep(.eodash-chart-wrapper:not(.fit-x-layout)),
.component-container > :deep(.d-flex.flex-column:has(.itemfilter-scroll)) {
  flex: 1 1 0;
  min-height: 0;
  height: auto;
}

.tabs {
  position: fixed;
  bottom: calc(v-bind("mainRectBottomPx") + v-bind("mobileTabsBottomOffset"));
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 20px);
  z-index: 10;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.panel-header {
  background-color: rgba(var(--v-theme-surface), 0.94);
}

:deep(.bg-surface),
.bg-surface {
  backdrop-filter: blur(10px) !important;
  border-radius: 8px;
  box-shadow:
    0px 0px 1px rgba(24, 39, 75, 0.22),
    0px 6px 12px -6px rgba(24, 39, 75, 0.12),
    0px 8px 24px -4px rgba(24, 39, 75, 0.08);
  background-color: rgba(
    var(--v-theme-surface),
    var(--v-surface-opacity, 0.8)
  ) !important;
}
</style>
