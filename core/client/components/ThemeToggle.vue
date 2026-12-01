<template>
  <div id="eodash-theme-toggle" ref="rootRef">
    <v-tooltip v-if="!mobile" :text="label">
      <template #activator="{ props: tooltipProps }">
        <v-btn
          v-bind="tooltipProps"
          :icon="[icon]"
          variant="text"
          density="compact"
          color="on-primary"
          :aria-label="label"
          :aria-pressed="isDark"
          data-testid="theme-toggle"
          @click="toggleTheme"
        />
      </template>
    </v-tooltip>
    <v-btn
      v-else
      :icon="[icon]"
      variant="text"
      density="compact"
      color="on-primary"
      :aria-label="label"
      :aria-pressed="isDark"
      data-testid="theme-toggle"
      @click="toggleTheme"
    />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useDisplay } from "vuetify";
import { mdiWeatherNight, mdiWeatherSunny } from "@mdi/js";
import { useThemeMode, useTransparentPanel } from "@/composables";

const { mobile } = useDisplay();
const { isDark, toggleTheme } = useThemeMode();

const icon = computed(() => (isDark.value ? mdiWeatherSunny : mdiWeatherNight));
const label = computed(() =>
  isDark.value ? "Switch to light mode" : "Switch to dark mode",
);

/** @type {import("vue").Ref<HTMLDivElement | null>} */
const rootRef = ref(null);
useTransparentPanel(rootRef);
</script>
