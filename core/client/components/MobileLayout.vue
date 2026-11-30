<template>
  <v-main class="overflow-hidden pa-0">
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
        class="mobile-tools-bar bg-surface"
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
        class="panel bg-surface"
      >
        <div class="panel-header">
          <span class="panel-title">{{ importedWidget.value.title }}</span>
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
        <Suspense suspensible>
          <div v-show="activeIdx === idx" class="component-container">
            <component
              :is="importedWidget.value.component"
              :key="importedWidget.value.id"
              v-bind="importedWidget.value.props"
            />
          </div>
        </Suspense>
      </div>
    </template>

    <nav v-if="tabWidgets.length" class="tabbed tabs">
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
import { useDefineTemplate } from "@/composables/DefineTemplate";
import { computed, ref, unref } from "vue";
import { useLayout } from "vuetify";

const { bgWidget, importedWidgets } = useDefineTemplate();
const { mainRect } = useLayout();

const activeIdx = ref(-1);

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

const panelTopOffset = computed(() => (hasToolsWidget.value ? "64px" : "8px"));

const tabWidgets = computed(() =>
  widgetsList.value
    .map((widget, idx) => ({ widget, idx }))
    .filter(
      ({ widget }) => widget.value.component && !isToolsWidget(widget.value),
    ),
);
</script>
<style scoped>
@import url("@eox/ui/style.css");

#bg-widget {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
}

.mobile-tools-bar {
  position: fixed;
  top: calc(v-bind("mainRectTopPx") + 8px);
  left: 12px;
  right: 12px;
  z-index: 4;
  border-radius: 8px;
  box-shadow:
    0px 0px 1px rgba(24, 39, 75, 0.22),
    0px 6px 12px -6px rgba(24, 39, 75, 0.12);
}

.panel {
  top: calc(v-bind("mainRectTopPx") + v-bind("panelTopOffset"));
  bottom: calc(v-bind("mainRectBottomPx") + 72px);
  position: fixed;
  left: 8px;
  right: 8px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 8px;
  box-shadow:
    0px 0px 1px rgba(24, 39, 75, 0.22),
    0px 6px 12px -6px rgba(24, 39, 75, 0.12),
    0px 8px 24px -4px rgba(24, 39, 75, 0.08);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  flex-shrink: 0;
}

.panel-title {
  font-weight: 600;
  font-size: 0.95rem;
}

.component-container {
  flex: 1 1 auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 8px;
}

.tabs {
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
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs a {
  flex: 1 0 auto;
  min-width: max-content;
  padding: 0 14px;
  white-space: nowrap;
}

:deep(.bg-surface),
.bg-surface {
  backdrop-filter: blur(10px) !important;
  background-color: rgba(
    var(--v-theme-surface),
    var(--v-surface-opacity, 0.92)
  ) !important;
}
</style>
