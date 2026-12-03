<template>
  <div id="eodash-layout-switcher" ref="rootRef">
    <v-tooltip v-if="!mobile" :text="`Switch to ${target} mode`">
      <template #activator="{ props: activatorProps }">
        <v-icon
          v-bind="activatorProps"
          :icon="[icon]"
          @click="switchTemplate"
        ></v-icon>
      </template>
    </v-tooltip>
    <v-icon v-else :icon="[icon]" @click="switchTemplate"></v-icon>
  </div>
</template>

<script setup>
import { activeTemplate } from "@/store/states";
import { useEodashActivity } from "@/composables/useActivity";
import { mdiViewDashboard } from "@mdi/js";
import { useTransparentPanel } from "@/composables";
import { ref } from "vue";
import { useDisplay } from "vuetify";

const { mobile } = useDisplay();
const props = defineProps({
  target: {
    type: String,
    default: "expert",
  },
  // mdi/js icon
  icon: {
    type: String,
    default: mdiViewDashboard,
  },
});

const emitActivity = useEodashActivity();
/** @param {MouseEvent} event */
const switchTemplate = (event) => {
  const previousTemplate = activeTemplate.value;
  if (previousTemplate === props.target) return;
  activeTemplate.value = props.target;
  emitActivity(
    "template-change",
    { template: props.target, previousTemplate },
    event,
  );
};

/** @type {import("vue").Ref<HTMLDivElement|null>} */
const rootRef = ref(null);
useTransparentPanel(rootRef);
</script>
