<template>
  <v-main class="dashboard-main">
    <eox-layout
      :mediaBreakpoints="[0, 960, 1921]"
      :gap="gap"
      :style="layoutStyle"
      class="dashboard-eox-layout"
    >
      <eox-layout-item
        v-if="bgWidget?.component"
        :key="bgWidget.id"
        class="bg-panel"
        :style="`margin: -${gap + 1}px;`"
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
            :id="importedWidget.value.id.toString()"
            :key="importedWidget.value.id"
            class="panel"
            :h="importedWidget.value.layout.h"
            :w="importedWidget.value.layout.w"
            :x="importedWidget.value.layout.x"
            :y="importedWidget.value.layout.y"
          >
            <Suspense>
              <div class="bg-surface pointer">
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
  </v-main>
</template>
<script setup>
import "@eox/layout";
import { useDefineTemplate } from "@/composables/DefineTemplate";

const { bgWidget, importedWidgets, gap } = useDefineTemplate();

const layoutStyle = {
  padding: gap.value + "px",
  overflow: "hidden !important",
};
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
