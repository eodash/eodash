<template>
  <div ref="rootEl" class="d-flex flex-column fill-height bg-primary">
    <div
      class="d-flex flex-row align-center fill-height justify-space-between pa-1 align-center"
    >
      <v-btn
        v-if="props.showIndicatorsBtn"
        color="secondary"
        class="text-none"
        :append-icon="[mdiPlusCircleOutline]"
        :text="indicatorBtnText"
        @click="dialog = !dialog"
      >
      </v-btn>
      <v-menu
        v-if="props.showSettingsMenu && hasSettingsContent"
        v-model="settingsOpen"
        :close-on-content-click="false"
        location="bottom start"
        :offset="8"
      >
        <template #activator="{ props: menuProps }">
          <v-btn
            v-bind="menuProps"
            icon
            variant="text"
            size="small"
            density="comfortable"
            color="on-primary"
            aria-label="Settings"
            title="Settings"
            data-testid="settings-menu-btn"
          >
            <v-icon :icon="[mdiCogOutline]" size="20" />
          </v-btn>
        </template>

        <v-list density="compact" min-width="175" rounded="lg" elevation="8">
          <template
            v-if="props.showLayoutSwitcher && availableTemplates.length > 1"
          >
            <div
              class="text-caption font-weight-medium text-medium-emphasis px-3 pt-1 pb-1"
            >
              Layout
            </div>
            <div role="radiogroup" aria-label="Layout">
              <v-list-item
                v-for="tpl in availableTemplates"
                :key="tpl"
                role="radio"
                :aria-checked="activeTemplate === tpl"
                :active="activeTemplate === tpl"
                color="primary"
                min-height="30"
                class="px-3"
                @click="selectTemplate(tpl, $event)"
              >
                <template #prepend>
                  <v-icon
                    :icon="[
                      activeTemplate === tpl
                        ? mdiRadioboxMarked
                        : mdiRadioboxBlank,
                    ]"
                    size="16"
                    class="mr-2"
                  />
                </template>
                <v-list-item-title class="text-body-2">
                  {{ formatTemplateName(tpl) }}
                </v-list-item-title>
              </v-list-item>
            </div>
          </template>

          <v-divider
            v-if="
              props.showLayoutSwitcher &&
              availableTemplates.length > 1 &&
              props.showThemeToggle
            "
            class="my-1"
          />

          <template v-if="props.showThemeToggle">
            <div
              class="text-caption font-weight-medium text-medium-emphasis px-3 pt-1 pb-1"
            >
              Appearance
            </div>
            <div class="px-3 pb-2">
              <v-btn-toggle
                :model-value="themePreference"
                mandatory
                density="compact"
                variant="outlined"
                color="primary"
                divided
                aria-label="Color theme"
                data-testid="theme-toggle"
              >
                <v-btn
                  value="light"
                  size="x-small"
                  :prepend-icon="[mdiWeatherSunny]"
                  class="text-none px-2"
                  @click="onThemeButtonClick('light', $event)"
                >
                  Light
                </v-btn>
                <v-btn
                  value="dark"
                  size="x-small"
                  :prepend-icon="[mdiWeatherNight]"
                  class="text-none px-2"
                  @click="onThemeButtonClick('dark', $event)"
                >
                  Dark
                </v-btn>
                <v-btn
                  value="system"
                  size="x-small"
                  :prepend-icon="[mdiThemeLightDark]"
                  class="text-none px-2"
                  @click="onThemeButtonClick('system', $event)"
                >
                  Auto
                </v-btn>
              </v-btn-toggle>
            </div>
          </template>
        </v-list>
      </v-menu>
      <div v-else-if="!props.showSettingsMenu" class="d-flex align-center ga-1">
        <ThemeToggle v-if="props.showThemeToggle" />
        <EodashLayoutSwitcher
          v-if="props.showLayoutSwitcher"
          :target="layoutTarget"
          :icon="layoutIcon"
        />
      </div>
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
import ThemeToggle from "@/components/ThemeToggle.vue";
import {
  mdiCogOutline,
  mdiPlusCircleOutline,
  mdiRadioboxBlank,
  mdiRadioboxMarked,
  mdiThemeLightDark,
  mdiViewDashboard,
  mdiWeatherNight,
  mdiWeatherSunny,
} from "@mdi/js";
import { computed, onMounted, ref, watch } from "vue";
import {
  useGetTemplates,
  useThemeMode,
  useTransparentPanel,
} from "@/composables";
import { useEodashActivity } from "@/composables/useActivity";
import { useDisplay } from "vuetify";
import { useSTAcStore } from "@/store/stac";
import { activeTemplate, indicator } from "@/store/states";
import { hasAutoOpened } from "@/utils/states";

const dialog = ref(false);
const settingsOpen = ref(false);
const availableTemplates = useGetTemplates();
const emitActivity = useEodashActivity();
const { isDark, themePreference, setThemePreference } = useThemeMode();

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
  /**
   * Show the configurable settings dropdown menu. When false, falls back to the standalone layout switcher icon.
   */
  showSettingsMenu: {
    type: Boolean,
    default: true,
  },
  showThemeToggle: {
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

const hasSettingsContent = computed(
  () =>
    (props.showLayoutSwitcher && availableTemplates.length > 1) ||
    props.showThemeToggle,
);

/**
 * @param {"light" | "dark" | "system"} pref
 * @param {MouseEvent} event
 */
function onThemeButtonClick(pref, event) {
  const previousTheme = themePreference.value;
  if (previousTheme === pref) return;
  setThemePreference(pref);
  emitActivity(
    "theme-change",
    { theme: pref, dark: isDark.value, previousTheme },
    event,
  );
}

/**
 * @param {string} tpl
 */
function formatTemplateName(tpl) {
  if (!tpl) return "";
  return tpl.charAt(0).toUpperCase() + tpl.slice(1);
}

/**
 * @param {string} tpl
 * @param {MouseEvent | KeyboardEvent} event
 */
function selectTemplate(tpl, event) {
  const previousTemplate = activeTemplate.value;
  if (previousTemplate !== tpl) {
    activeTemplate.value = tpl;
    emitActivity("template-change", { template: tpl, previousTemplate }, event);
  }
  settingsOpen.value = false;
}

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
</style>
