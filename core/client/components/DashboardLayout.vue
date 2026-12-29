<template>
  <v-main
    ref="mainRef"
    :class="{ 'is-mobile': smAndDown }"
    :style="
      smAndDown
        ? { '--eodash-mobile-bottom-offset': mobileBottomOffsetPx }
        : undefined
    "
  >
    <eox-layout
      :mediaBreakpoints="[0, 960, 1921]"
      :gap="smAndDown ? 0 : gap"
      :style="layoutStyle"
    >
      <eox-layout-item
        v-if="bgWidget?.component"
        :key="bgWidget.id"
        class="bg-panel"
        :style="smAndDown ? undefined : `margin: -${gap + 1}px;`"
        x="0"
        y="0"
        h="12"
        w="12"
      >
        <Suspense>
          <component
            :is="bgWidget?.component"
            id="bg-widget"
            v-bind="bgWidget?.props"
          />
        </Suspense>
      </eox-layout-item>
      <template v-for="(importedWidget, idx) in importedWidgets" :key="idx">
        <Transition name="fade">
          <eox-layout-item
            v-if="importedWidget.value.component"
            v-show="
              !smAndDown ||
              !isMobileSheetWidget(importedWidget.value) ||
              activeIdx === idx
            "
            :id="importedWidget.value.id.toString()"
            :key="importedWidget.value.id"
            class="panel"
            :class="{
              'mobile-tools-panel':
                smAndDown && isToolsWidget(importedWidget.value),
              'is-secondary-tools': smAndDown && getToolsOrderIndex(idx) > 0,
              'mobile-datepicker-panel':
                smAndDown && isDatePickerWidget(importedWidget.value),
              'mobile-sheet-panel':
                smAndDown && isMobileSheetWidget(importedWidget.value),
            }"
            :h="importedWidget.value.layout.h"
            :w="importedWidget.value.layout.w"
            :x="importedWidget.value.layout.x"
            :y="importedWidget.value.layout.y"
          >
            <Suspense>
              <div
                class="bg-surface pointer"
                :class="{
                  'mobile-sheet-surface d-flex flex-column h-100 rounded-lg overflow-y-auto overflow-x-hidden':
                    smAndDown && isMobileSheetWidget(importedWidget.value),
                }"
              >
                <div
                  v-if="smAndDown && isMobileSheetWidget(importedWidget.value)"
                  class="mobile-sheet-header d-flex align-center justify-space-between px-4 py-1 border-b flex-shrink-0"
                >
                  <span
                    class="mobile-sheet-title text-subtitle-2 font-weight-medium"
                    >{{
                      getMobileSheetTitle(
                        importedWidget.value,
                        hasCompareWidgets,
                      )
                    }}</span
                  >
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
                <component
                  :is="importedWidget.value.component"
                  :key="importedWidget.value.id"
                  v-bind="importedWidget.value.props"
                />
              </div>
            </Suspense>
          </eox-layout-item>
        </Transition>
      </template>
    </eox-layout>

    <v-sheet
      v-if="smAndDown && tabWidgets.length"
      tag="nav"
      rounded="lg"
      class="mobile-tabs bg-surface d-flex align-center pa-1 ga-1"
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
        <span
          v-if="hasCompareWidgets"
          class="mobile-tab-compare-tag ml-1"
          aria-hidden="true"
        >{{ isCompareWidget(widget.value) ? "2" : "1" }}</span>
      </v-btn>
    </v-sheet>
  </v-main>
</template>
<script setup>
import "@eox/layout";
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
import { useDisplay, useLayout } from "vuetify";

const { bgWidget, importedWidgets, gap } = useDefineTemplate();
const { smAndDown } = useDisplay();
const { mainRect } = useLayout();

const mainRef = useTemplateRef("mainRef");
const activeIdx = ref(-1);
const mobileDatePickerHeight = ref(0);

const layoutStyle = computed(() => ({
  padding: (smAndDown.value ? 0 : gap.value) + "px",
  overflow: "hidden !important",
}));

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

const mobileSheetTopOffset = computed(() => {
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
  if (!root || !smAndDown.value) {
    mobileDatePickerHeight.value = 0;
    return;
  }
  const panelEl = /** @type {HTMLElement | null} */ (
    root.querySelector(".mobile-datepicker-panel")
  );
  const innerEl = /** @type {HTMLElement | null} */ (
    panelEl?.querySelector(".datePicker") ?? panelEl
  );
  if (!innerEl || getComputedStyle(innerEl).display === "none") {
    mobileDatePickerHeight.value = 0;
    return;
  }
  mobileDatePickerHeight.value = Math.round(
    innerEl.getBoundingClientRect().height,
  );
};

const observeMobileDatePicker = () => {
  disconnectDatePickerObservers();
  const root = /** @type {HTMLElement | null} */ (
    /** @type {any} */ (mainRef.value)?.$el ?? null
  );
  if (!root || !smAndDown.value) {
    mobileDatePickerHeight.value = 0;
    return;
  }

  const attachResizeTargets = () => {
    if (!datePickerResizeObserver) return;
    datePickerResizeObserver.disconnect();
    root
      .querySelectorAll(
        ".mobile-datepicker-panel, .mobile-datepicker-panel .datePicker",
      )
      .forEach((el) => datePickerResizeObserver?.observe(el));
    syncDatePickerHeight();
  };

  if (typeof ResizeObserver !== "undefined") {
    datePickerResizeObserver = new ResizeObserver(() => {
      syncDatePickerHeight();
    });
  }

  if (typeof MutationObserver !== "undefined") {
    datePickerMutationObserver = new MutationObserver(() => {
      attachResizeTargets();
    });
    datePickerMutationObserver.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  }

  attachResizeTargets();
};

onMounted(() => {
  if (smAndDown.value) {
    observeMobileDatePicker();
  }
});

watch(
  [mainRef, smAndDown, () => widgetsList.value.map((w) => w.value.component)],
  () => {
    if (
      activeIdx.value >= 0 &&
      (!widgetsList.value[activeIdx.value]?.value.component ||
        !isMobileSheetWidget(widgetsList.value[activeIdx.value].value))
    ) {
      activeIdx.value = -1;
    }
    if (smAndDown.value) {
      observeMobileDatePicker();
    } else {
      disconnectDatePickerObservers();
      mobileDatePickerHeight.value = 0;
    }
  },
  { immediate: true, flush: "post" },
);

onBeforeUnmount(disconnectDatePickerObservers);
</script>
<style scoped>
.panel {
  position: relative;
  overflow: auto;
  z-index: 1;
  pointer-events: none;
}

.pointer {
  pointer-events: all;
}

.bg-panel {
  z-index: 0;
  border-radius: 0px !important;
}

.is-mobile .bg-panel {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.mobile-tools-panel {
  position: fixed !important;
  top: calc(v-bind("mainRectTopPx") + 8px);
  left: 12px;
  right: 12px;
  z-index: 4;
  height: auto !important;
  max-height: fit-content;
  overflow: visible;
}

.mobile-tools-panel.is-secondary-tools {
  top: calc(v-bind("mainRectTopPx") + 56px);
}

.mobile-tools-panel > .pointer,
.mobile-tools-panel :deep(.bg-primary) {
  border-radius: 8px;
}

.mobile-datepicker-panel {
  position: fixed !important;
  bottom: calc(v-bind("mainRectBottomPx") + 22px);
  left: 50% !important;
  right: auto !important;
  transform: translateX(-50%);
  width: max-content !important;
  max-width: calc(100% - 16px);
  height: auto !important;
  max-height: fit-content;
  z-index: 10;
  overflow: visible !important;
}

.mobile-sheet-panel {
  position: fixed !important;
  top: calc(v-bind("mainRectTopPx") + v-bind("mobileSheetTopOffset"));
  bottom: calc(v-bind("mainRectBottomPx") + v-bind("mobileBottomOffsetPx"));
  left: 10px;
  right: 10px;
  z-index: 5;
  overflow: hidden;
}

.mobile-sheet-surface {
  -webkit-overflow-scrolling: touch;
}

.mobile-sheet-surface > :not(.mobile-sheet-header) {
  flex-shrink: 0;
}

.mobile-sheet-surface > :deep(.eodash-process-container),
.mobile-sheet-surface > :deep(.eodash-chart-wrapper:not(.fit-x-layout)),
.mobile-sheet-surface > :deep(.d-flex.flex-column:has(.itemfilter-scroll)) {
  flex: 1 1 0;
  min-height: 0;
  height: auto;
}

.mobile-sheet-header {
  position: sticky;
  top: 0;
  z-index: 3;
  background-color: rgba(var(--v-theme-surface), 0.94);
}

.mobile-tabs {
  position: fixed;
  bottom: calc(v-bind("mainRectBottomPx") + v-bind("mobileTabsBottomOffset"));
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100% - 20px);
  min-height: 40px;
  z-index: 10;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.mobile-tabs :deep(.v-btn) {
  height: 32px;
}

.mobile-tab-compare-tag {
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.38);
  color: rgba(var(--v-theme-on-surface), 0.75);
}

.mobile-tabs::-webkit-scrollbar {
  display: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.bg-surface,
.bg-primary {
  backdrop-filter: blur(10px) !important;
  border-radius: 8px;
  border: none;
  box-shadow:
    0px 0px 1px rgba(24, 39, 75, 0.22),
    0px 6px 12px -6px rgba(24, 39, 75, 0.12),
    0px 8px 24px -4px rgba(24, 39, 75, 0.08);
  max-height: 100%;
  overflow: auto;
  scrollbar-color: rgba(var(--v-theme-on-surface), 0.2) transparent;
  scrollbar-width: thin;
}

.bg-surface {
  background-color: rgba(
    var(--v-theme-surface),
    var(--v-surface-opacity, 0.8)
  ) !important;
}

.bg-primary {
  background-color: rgba(
    var(--v-theme-primary),
    var(--v-primary-opacity, 0.8)
  ) !important;
}
</style>
