<template>
  <v-main class="dashboard-main">
    <eox-layout
      ref="layoutRef"
      :mediaBreakpoints="[0, 960, 1921]"
      :gap="gap"
      :style="layoutStyle"
      class="dashboard-eox-layout"
      :class="layoutSizeClass"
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
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import "@eox/layout";
import { useDefineTemplate } from "@/composables/DefineTemplate";

const { bgWidget, importedWidgets, gap } = useDefineTemplate();

const layoutStyle = computed(() => ({
  padding: gap.value + "px",
  overflow: "hidden !important",
}));

/** @type {import("vue").Ref<HTMLElement | null>} */
const layoutRef = ref(null);
const layoutContentWidth = ref(0);

// Match eox-layout's container-query breakpoints on its content box (excluding
// `gap` padding on each side) so column tracks never switch ahead of items.
const layoutSizeClass = computed(() => {
  if (layoutContentWidth.value >= 1921) {
    return "dashboard-eox-layout--lg";
  }
  if (layoutContentWidth.value >= 960) {
    return "dashboard-eox-layout--md";
  }
  return "";
});

/** @type {ResizeObserver | null} */
let resizeObserver = null;

onMounted(() => {
  const el = layoutRef.value;
  if (!el) return;
  layoutContentWidth.value = Math.max(0, el.clientWidth - 2 * gap.value);
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        layoutContentWidth.value = entry.contentRect.width;
      }
    });
    resizeObserver.observe(el);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>
<style scoped>
.dashboard-main {
  width: 100%;
}

.dashboard-eox-layout--md {
  --eox-layout-columns: repeat(3, minmax(0, clamp(72px, 6.5%, 102px)))
    repeat(6, minmax(0, 1fr)) repeat(3, minmax(0, clamp(72px, 6.5%, 102px)));
  --eox-layout-rows: auto repeat(11, minmax(0, 1fr));
}

.dashboard-eox-layout--lg {
  --eox-layout-columns: repeat(2, minmax(0, clamp(140px, 7%, 168px)))
    repeat(8, minmax(0, 1fr)) repeat(2, minmax(0, clamp(140px, 7%, 168px)));
  --eox-layout-rows: auto repeat(11, minmax(0, 1fr));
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
