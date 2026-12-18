<template>
  <v-menu v-if="Object.keys(options).length > 1" location="start">
    <template #activator="{ props: menuProps }">
      <button
        v-bind="menuProps"
        class="projection-switcher primary small circle small-elevate"
      >
        <i class="small">
          <svg viewBox="0 0 24 24">
            <path :d="options[current]?.icon ?? mdiEarthBox" />
          </svg>
        </i>
        <div class="tooltip left">
          Projection: {{ TITLES[current] ?? current }}
        </div>
      </button>
    </template>
    <v-list density="compact" color="primary" class="projection-menu">
      <v-list-item
        v-for="(option, code) in options"
        :key="code"
        :active="code === current"
        :title="TITLES[code] ?? code"
        :subtitle="TITLES[code] && code"
        @click="selectProjection(option.projection, $event)"
      >
        <template v-if="option.icon" #prepend>
          <v-icon :icon="[option.icon]" class="tiny" />
        </template>
        <template v-if="code === availableMapProjection" #append>
          <v-icon
            :icon="[mdiDatabaseOutline]"
            class="tiny"
            title="The collection's native projection"
          />
        </template>
      </v-list-item>
    </v-list>
  </v-menu>
</template>
<script setup>
import { computed } from "vue";
import { mdiDatabaseOutline, mdiEarthBox } from "@mdi/js";
import { selectMapProjection } from "@/store/actions";
import { useEodashActivity } from "@/composables/useActivity";
import { availableMapProjection, isGlobe, mapProjection } from "@/store/states";

defineProps({ options: { type: Object, required: true } });

/** @type {Record<string, string>} */
const TITLES = {
  "EPSG:3857": "Web Mercator",
  "EPSG:4326": "WGS 84",
  globe: "3D globe",
};

const current = computed(() => (isGlobe.value ? "globe" : mapProjection.value));

const emitActivity = useEodashActivity();
/**
 * @param {import("@eodash/stac").Projection} projection
 * @param {Event} event
 */
const selectProjection = async (projection, event) => {
  const previousProjection = current.value;
  await selectMapProjection(projection);
  if (current.value === previousProjection) return;
  emitActivity(
    "projection-change",
    { projection: current.value, previousProjection },
    event,
  );
};
</script>
<style scoped>
@import url("@eox/ui/style.css");

/* the parent column blocks pointer events and its scoped button rule does not reach here */
.projection-switcher {
  pointer-events: auto !important;
  margin-bottom: 5px;
  background-color: var(--primary);
}

.projection-menu :deep(.v-list-item-title) {
  font-size: 0.875rem;
}

.projection-menu :deep(.v-list-item-subtitle) {
  font-size: 0.75rem;
}
</style>
