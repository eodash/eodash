<template>
  <div ref="rootEl" class="d-flex flex-column fill-height bg-primary">
    <div
      class="d-flex flex-row align-center fill-height justify-space-between pa-1 align-center"
    >
      <v-btn
        v-if="props.showIndicatorsBtn"
        color="secondary"
        class="text-none"
        :append-icon="[props.indicatorBtnIcon]"
        :text="indicatorBtnText"
        :title="
          activeIndicatorTitle
            ? `${activeIndicatorTitle} — Change indicator`
            : props.indicatorBtnText
        "
        data-testid="indicator-selector-btn"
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

        <v-list
          v-if="props.showLayoutSwitcher && availableTemplates.length > 1"
          density="compact"
          min-width="180"
          max-width="280"
          rounded="lg"
          elevation="8"
          role="radiogroup"
          aria-label="View mode"
        >
          <div
            class="text-caption font-weight-medium text-medium-emphasis px-3 pt-1 pb-1"
          >
            View mode
          </div>
          <v-list-item
            v-for="tpl in templateOptions"
            :key="tpl.name"
            role="radio"
            :aria-checked="activeTemplate === tpl.name"
            :active="activeTemplate === tpl.name"
            color="primary"
            min-height="30"
            :prepend-gap="10"
            class="px-3 py-1"
            @click="selectTemplate(tpl.name, $event)"
          >
            <template #prepend>
              <v-icon
                :icon="[
                  activeTemplate === tpl.name
                    ? mdiRadioboxMarked
                    : mdiRadioboxBlank,
                ]"
                size="16"
              />
            </template>
            <v-list-item-title class="text-body-2">
              {{ tpl.label }}
            </v-list-item-title>
            <v-list-item-subtitle
              v-if="tpl.description"
              class="text-caption text-wrap"
            >
              {{ tpl.description }}
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </v-menu>
      <EodashLayoutSwitcher
        v-else-if="!props.showSettingsMenu && props.showLayoutSwitcher"
        :target="layoutTarget"
        :icon="layoutIcon"
      />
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
import {
  mdiCogOutline,
  mdiMenuOpen,
  mdiRadioboxBlank,
  mdiRadioboxMarked,
  mdiViewDashboard,
} from "@mdi/js";
import { computed, inject, onMounted, ref, watch } from "vue";
import { useGetTemplates, useTransparentPanel } from "@/composables";
import { useEodashActivity } from "@/composables/useActivity";
import { useDisplay } from "vuetify";
import { useSTAcStore } from "@/store/stac";
import { activeTemplate, indicator } from "@/store/states";
import { eodashKey } from "@/utils/keys";
import { hasAutoOpened } from "@/utils/states";

const dialog = ref(false);
const settingsOpen = ref(false);
const eodash = inject(eodashKey, null);
const availableTemplates = useGetTemplates();
const emitActivity = useEodashActivity();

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
  // mdi/js icon
  indicatorBtnIcon: {
    type: String,
    default: mdiMenuOpen,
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

const activeIndicatorTitle = computed(() => {
  if (props.itemFilterConfig?.enableCompare) {
    return store.selectedCompareStac?.title ?? "";
  }
  return store.selectedStac?.title ?? "";
});

const hasSettingsContent = computed(
  () => props.showLayoutSwitcher && availableTemplates.length > 1,
);

const templateOptions = computed(() =>
  availableTemplates.map((name) => ({
    name,
    label: formatTemplateName(name),
    description:
      eodash && "templates" in eodash
        ? eodash.templates?.[name]?.description
        : undefined,
  })),
);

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
