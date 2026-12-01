<template>
  <v-main class="dashboard-main" :class="{ 'is-mobile': smAndDown }">
    <eox-layout
      :mediaBreakpoints="[0, 960, 1921]"
      :gap="smAndDown ? 0 : gap"
      :style="layoutStyle"
      class="dashboard-eox-layout"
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
              isToolsWidget(importedWidget.value) ||
              activeIdx === idx
            "
            :id="importedWidget.value.id.toString()"
            :key="importedWidget.value.id"
            class="panel"
            :class="{
              'mobile-tools-panel':
                smAndDown && isToolsWidget(importedWidget.value),
              'mobile-sheet-panel':
                smAndDown && !isToolsWidget(importedWidget.value),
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
                  'mobile-sheet-surface':
                    smAndDown && !isToolsWidget(importedWidget.value),
                }"
              >
                <div
                  v-if="smAndDown && !isToolsWidget(importedWidget.value)"
                  class="mobile-sheet-header"
                >
                  <span class="mobile-sheet-title">{{
                    importedWidget.value.title
                  }}</span>
                  <button
                    class="circle small transparent close-btn"
                    aria-label="Close panel"
                    @click="activeIdx = -1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                      <title>close</title>
                      <path
                        d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"
                      />
                    </svg>
                  </button>
                </div>
                <div
                  :class="{
                    'mobile-sheet-body':
                      smAndDown && !isToolsWidget(importedWidget.value),
                  }"
                >
                  <component
                    :is="importedWidget.value.component"
                    :key="importedWidget.value.id"
                    v-bind="importedWidget.value.props"
                  />
                </div>
              </div>
            </Suspense>
          </eox-layout-item>
        </Transition>
      </template>
    </eox-layout>

    <nav v-if="smAndDown && tabWidgets.length" class="tabbed tabs mobile-tabs">
      <a
        v-for="{ widget, idx } in tabWidgets"
        :key="idx"
        :class="{ active: activeIdx === idx }"
        @click="activeIdx = activeIdx === idx ? -1 : idx"
      >
        <span>{{ widget.value.title }}</span>
      </a>
    </nav>
  </v-main>
</template>
<script setup>
import "@eox/layout";
import { useDefineTemplate } from "@/composables/DefineTemplate";
import { computed, ref, unref, watch } from "vue";
import { useDisplay, useLayout } from "vuetify";

const { bgWidget, importedWidgets, gap } = useDefineTemplate();
const { smAndDown } = useDisplay();
const { mainRect } = useLayout();

const activeIdx = ref(-1);

const layoutStyle = computed(() => ({
  padding: (smAndDown.value ? 0 : gap.value) + "px",
  overflow: "hidden !important",
}));

const mainRectTopPx = computed(() => `${mainRect.value.top}px`);
const mainRectBottomPx = computed(() => `${mainRect.value.bottom}px`);

/** @param {import("@/composables/DefineWidgets").DefinedWidget} w */
const isToolsWidget = (w) =>
  w?.widgetName === "EodashTools" ||
  String(w?.id).toLowerCase().includes("tools");

const widgetsList = computed(() => unref(importedWidgets));

const hasToolsWidget = computed(() =>
  widgetsList.value.some((w) => w.value.component && isToolsWidget(w.value)),
);

const mobileSheetTopOffset = computed(() =>
  hasToolsWidget.value ? "64px" : "8px",
);

const tabWidgets = computed(() =>
  widgetsList.value
    .map((widget, idx) => ({ widget, idx }))
    .filter(
      ({ widget }) => widget.value.component && !isToolsWidget(widget.value),
    ),
);

watch(
  () => widgetsList.value.map((w) => w.value.component),
  () => {
    if (
      activeIdx.value >= 0 &&
      !widgetsList.value[activeIdx.value]?.value.component
    ) {
      activeIdx.value = -1;
    }
  },
);
</script>
<style scoped>
.dashboard-main {
  container-type: inline-size;
  width: 100%;
}

@container (min-width: 960px) {
  .dashboard-eox-layout {
    --eox-layout-columns: repeat(3, minmax(0, clamp(90px, 7.2%, 114px)))
      repeat(6, minmax(0, 1fr)) repeat(3, minmax(0, clamp(90px, 7.2%, 114px)));
    --eox-layout-rows: auto repeat(11, minmax(0, 1fr));
  }
}

@container (min-width: 1921px) {
  .dashboard-eox-layout {
    --eox-layout-columns: repeat(2, minmax(0, clamp(140px, 8.5%, 182px)))
      repeat(8, minmax(0, 1fr)) repeat(2, minmax(0, clamp(140px, 8.5%, 182px)));
    --eox-layout-rows: auto repeat(11, minmax(0, 1fr));
  }
}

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

.mobile-sheet-panel {
  position: fixed !important;
  top: calc(v-bind("mainRectTopPx") + v-bind("mobileSheetTopOffset"));
  bottom: calc(v-bind("mainRectBottomPx") + 72px);
  left: 8px;
  right: 8px;
  z-index: 5;
  overflow: hidden;
}

.mobile-sheet-surface {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 100%;
  overflow: hidden;
  background-color: rgba(
    var(--v-theme-surface),
    var(--v-surface-opacity, 0.92)
  ) !important;
}

.mobile-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  flex-shrink: 0;
}

.mobile-sheet-title {
  font-weight: 600;
  font-size: 0.95rem;
}

.mobile-sheet-body {
  flex: 1 1 auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 8px;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 6px;
}

.close-btn:hover {
  background-color: rgba(var(--v-theme-on-surface), 0.08);
}

.close-btn svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.mobile-tabs {
  position: fixed;
  bottom: calc(v-bind("mainRectBottomPx") + 12px);
  left: 12px;
  right: 12px;
  width: calc(100% - 24px);
  height: 48px;
  z-index: 10;
  background-color: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border-radius: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  display: flex;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.mobile-tabs::-webkit-scrollbar {
  display: none;
}

.mobile-tabs a {
  flex: 1 0 auto;
  min-width: max-content;
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 14px;
  white-space: nowrap;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  color: inherit;
  text-decoration: none;
  border-bottom: 2px solid transparent;
}

.mobile-tabs a.active {
  color: rgb(var(--v-theme-primary));
  border-bottom-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.08);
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
