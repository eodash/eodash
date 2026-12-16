<template>
  <HeaderComponent v-if="!eodash?.brand.noLayout" />
  <EodashOverlay />
  <Suspense>
    <TemplateComponent :style="{ height: templateHeight }" />
    <template #fallback>
      <div class="loading-container">
        <Loading />
      </div>
    </template>
  </Suspense>
  <FooterComponent v-if="!eodash?.brand.noLayout" />
</template>

<script setup>
import { useEodashRuntime } from "@/composables/DefineEodash";
import {
  initThemeMode,
  useURLSearchParametersSync,
  useUpdateTheme,
} from "@/composables";
import { useSTAcStore } from "@/store/stac";
import { computed, defineAsyncComponent } from "vue";
import { useDisplay } from "vuetify";
import { loadFont } from "@/utils";
import Loading from "@/components/Loading.vue";
import EodashOverlay from "@/components/EodashOverlay.vue";

const props = defineProps({
  config: {
    type: [String, Function],
  },
  isWebComponent: {
    type: Boolean,
    default: false,
  },
});

useURLSearchParametersSync();

const eodash = await useEodashRuntime(props.config);
if (!eodash) {
  throw new Error(
    "Eodash configuration is not defined. Please provide a valid configuration file or object.",
  );
}

const theme = useUpdateTheme("dashboardTheme", {
  ...(eodash?.brand?.theme ?? {}),
});
initThemeMode(eodash?.brand?.theme ?? {}, theme);

await loadFont(eodash?.brand?.font, props.isWebComponent);

const { loadSTAC, init } = useSTAcStore();
init(
  eodash.stacEndpoint,
  eodash.options?.renders,
  eodash.options?.layerExtent,
  eodash.options?.observationPointThemes,
);
await loadSTAC();

const { smAndDown } = useDisplay();

const TemplateComponent = computed(() =>
  smAndDown.value
    ? defineAsyncComponent(() => import(`@/components/MobileLayout.vue`))
    : defineAsyncComponent(() => import(`@/components/DashboardLayout.vue`)),
);

const HeaderComponent = defineAsyncComponent(
  () => import(`@/components/Header.vue`),
);
const FooterComponent = defineAsyncComponent(
  () => import(`@/components/Footer.vue`),
);

const templateHeight = "100%";
</script>
<style>
.loading-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

div.v-application__wrap {
  height: 100%;
  min-height: 100%;
}
eo-dash {
  overflow: hidden;
  display: block;
}
/* set eox-elements colors css vars to match the active Vuetify theme, scoped to eodash */
eo-dash,
.v-application,
.v-overlay-container {
  --eox-theme-light-primary: var(--v-theme-primary) !important;
  --eox-theme-light-on-primary: var(--v-theme-on-primary) !important;
  --eox-theme-light-secondary: var(--v-theme-secondary) !important;
  --eox-theme-light-on-secondary: var(--v-theme-on-secondary) !important;
  --eox-theme-light-surface: var(--v-theme-surface) !important;
  --eox-theme-light-on-surface: var(--v-theme-on-surface) !important;
  --eox-theme-light-background: var(--v-theme-background) !important;
  --eox-theme-light-on-background: var(--v-theme-on-background) !important;
  --eox-theme-light-accent: var(--v-theme-accent) !important;
  --eox-theme-light-error: var(--v-theme-error) !important;
  --eox-theme-light-info: var(--v-theme-info) !important;
  --eox-theme-light-success: var(--v-theme-success) !important;
  --eox-theme-light-warning: var(--v-theme-warning) !important;

  --eox-theme-dark-primary: var(--v-theme-primary) !important;
  --eox-theme-dark-on-primary: var(--v-theme-on-primary) !important;
  --eox-theme-dark-secondary: var(--v-theme-secondary) !important;
  --eox-theme-dark-on-secondary: var(--v-theme-on-secondary) !important;
  --eox-theme-dark-surface: var(--v-theme-surface) !important;
  --eox-theme-dark-on-surface: var(--v-theme-on-surface) !important;
  --eox-theme-dark-background: var(--v-theme-background) !important;
  --eox-theme-dark-on-background: var(--v-theme-on-background) !important;
  --eox-theme-dark-accent: var(--v-theme-accent) !important;
  --eox-theme-dark-error: var(--v-theme-error) !important;
  --eox-theme-dark-info: var(--v-theme-info) !important;
  --eox-theme-dark-success: var(--v-theme-success) !important;
  --eox-theme-dark-warning: var(--v-theme-warning) !important;

  --primary: rgb(var(--v-theme-primary)) !important;
  --on-primary: rgb(var(--v-theme-on-primary)) !important;
  --secondary: rgb(var(--v-theme-secondary)) !important;
  --on-secondary: rgb(var(--v-theme-on-secondary)) !important;
  --surface: rgb(var(--v-theme-surface)) !important;
  --on-surface: rgb(var(--v-theme-on-surface)) !important;
  --background: rgb(var(--v-theme-background)) !important;
  --on-background: rgb(var(--v-theme-on-background)) !important;
  --error: rgb(var(--v-theme-error)) !important;
  --on-error: rgb(var(--v-theme-on-error)) !important;
}

eo-dash.light,
.v-application.light,
.v-theme--dashboardTheme,
.v-overlay-container.light,
:is(
    eo-dash.light,
    .v-application.light,
    .v-theme--dashboardTheme,
    .v-overlay-container.light
  )
  :is(
    eox-map,
    eox-map-compare,
    eox-layercontrol,
    eox-itemfilter,
    eox-timecontrol,
    eox-timecontrol-date,
    eox-timecontrol-picker,
    eox-jsonform,
    eox-stacinfo,
    eox-chart,
    eox-drawtools,
    eox-geosearch
  ),
body:has(.v-application.light) > .vc,
body:has(eo-dash.light) > .vc {
  --primary: rgb(var(--v-theme-primary)) !important;
  --on-primary: rgb(var(--v-theme-on-primary)) !important;
  --secondary: rgb(var(--v-theme-secondary)) !important;
  --on-secondary: rgb(var(--v-theme-on-secondary)) !important;
  --surface: rgb(var(--v-theme-surface)) !important;
  --on-surface: rgb(var(--v-theme-on-surface)) !important;
  --background: rgb(var(--v-theme-background)) !important;
  --on-background: rgb(var(--v-theme-on-background)) !important;
  --error: rgb(var(--v-theme-error)) !important;
  --on-error: rgb(var(--v-theme-on-error)) !important;
  --primary-container: rgb(var(--eox-theme-light-primary-container));
  --on-primary-container: #001d36;
  --secondary-container: #d7e3f7;
  --on-secondary-container: #101c2b;
  --tertiary: rgb(var(--eox-theme-light-tertiary));
  --on-tertiary: rgb(var(--eox-theme-light-on-tertiary));
  --tertiary-container: #f2daff;
  --on-tertiary-container: #251431;
  --error-container: #ffdad6;
  --on-error-container: #410002;
  --surface-variant: #dfe2eb;
  --on-surface-variant: #43474e;
  --outline: rgb(var(--eox-theme-light-outline));
  --outline-variant: rgb(var(--eox-theme-light-outline-variant));
  --inverse-surface: #2f3033;
  --inverse-on-surface: #f1f0f4;
  --inverse-primary: #9ecaff;
  --surface-dim: rgb(var(--eox-theme-light-surface-dim));
  --surface-bright: rgb(var(--eox-theme-light-surface-bright));
  --surface-container-lowest: #ffffff;
  --surface-container-low: #f4f3f7;
  --surface-container: #eeedf1;
  --surface-container-high: #e8e8eb;
  --surface-container-highest: #e2e2e6;
}

eo-dash.dark,
.v-application.dark,
.v-theme--dashboardDarkTheme,
.v-overlay-container.dark,
:is(
    eo-dash.dark,
    .v-application.dark,
    .v-theme--dashboardDarkTheme,
    .v-overlay-container.dark
  )
  :is(
    eox-map,
    eox-map-compare,
    eox-layercontrol,
    eox-itemfilter,
    eox-timecontrol,
    eox-timecontrol-date,
    eox-timecontrol-picker,
    eox-jsonform,
    eox-stacinfo,
    eox-chart,
    eox-drawtools,
    eox-geosearch
  ),
body:has(.v-application.dark) > .vc,
body:has(eo-dash.dark) > .vc {
  --primary: rgb(var(--v-theme-primary)) !important;
  --on-primary: rgb(var(--v-theme-on-primary)) !important;
  --secondary: rgb(var(--v-theme-secondary)) !important;
  --on-secondary: rgb(var(--v-theme-on-secondary)) !important;
  --surface: rgb(var(--v-theme-surface)) !important;
  --on-surface: rgb(var(--v-theme-on-surface)) !important;
  --background: rgb(var(--v-theme-background)) !important;
  --on-background: rgb(var(--v-theme-on-background)) !important;
  --error: rgb(var(--v-theme-error)) !important;
  --on-error: rgb(var(--v-theme-on-error)) !important;
  --primary-container: rgb(var(--eox-theme-dark-primary-container));
  --on-primary-container: #d1e4ff;
  --secondary-container: #3b4858;
  --on-secondary-container: rgb(var(--eox-theme-dark-on-secondary-container));
  --tertiary: rgb(var(--eox-theme-dark-tertiary));
  --on-tertiary: rgb(var(--eox-theme-dark-on-tertiary));
  --tertiary-container: #523f5f;
  --on-tertiary-container: #f2daff;
  --error-container: #93000a;
  --on-error-container: #ffb4ab;
  --surface-variant: #43474e;
  --on-surface-variant: #c3c7cf;
  --outline: rgb(var(--eox-theme-dark-outline));
  --outline-variant: rgb(var(--eox-theme-dark-outline-variant));
  --inverse-surface: #e2e2e6;
  --inverse-on-surface: #2f3033;
  --inverse-primary: #0161a3;
  --surface-dim: rgb(var(--eox-theme-dark-surface-dim));
  --surface-bright: rgb(var(--eox-theme-dark-surface-bright));
  --surface-container-lowest: #1e2022;
  --surface-container-low: #1a1c1e;
  --surface-container: #1e2022;
  --surface-container-high: #282a2d;
  --surface-container-highest: #333538;
}

body:has(.v-application.dark) > .vc,
body:has(eo-dash.dark) > .vc {
  --primary: rgb(var(--eox-theme-dark-primary));
  --on-primary: rgb(var(--eox-theme-dark-on-primary));
  --secondary: rgb(var(--eox-theme-dark-secondary));
  --on-secondary: rgb(var(--eox-theme-dark-on-secondary));
  --surface: rgb(var(--eox-theme-dark-surface));
  --on-surface: rgb(var(--eox-theme-dark-on-surface));
  --background: rgb(var(--eox-theme-dark-background));
  --on-background: #e2e2e6;
}
</style>
