<template>
  <span ref="hostEl">
    <v-dialog
      v-bind="config"
      v-model="dialog"
      absolute
      scrollable
      scroll-strategy="block"
      close-on-back
    >
      <v-sheet
        rounded="lg"
        elevation="8"
        class="popup-sheet d-flex flex-column position-relative overflow-hidden fill-height"
      >
        <v-btn
          v-if="closable"
          icon
          size="small"
          variant="tonal"
          class="popup-close-btn"
          aria-label="Close"
          @click="dialog = false"
        >
          <v-icon :icon="[mdiClose]" />
        </v-btn>
        <div
          class="popup-body flex-grow-1 overflow-y-auto"
          @eox:activity.stop="forwardActivity"
        >
          <component
            :is="definedWidget.component"
            v-if="widget"
            :key="definedWidget.id"
            v-bind="definedWidget.props"
          />
          <span v-if="$slots.default">
            <slot />
          </span>
        </div>
      </v-sheet>
    </v-dialog>
  </span>
</template>
<script setup>
import { computed, useTemplateRef } from "vue";
import { mdiClose } from "@mdi/js";
import { useDefineWidgets } from "@/composables/DefineWidgets";
import { enrichChildActivity } from "@/composables/useActivity";

const dialog = defineModel({ type: Boolean, required: true, default: false });
const hostEl = useTemplateRef("hostEl");

/** @param {Event} event */
const forwardActivity = (event) => {
  enrichChildActivity(event, props.context);
  const detail = /** @type {CustomEvent} */ (event).detail;
  hostEl.value?.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
};

const props = defineProps({
  widget: {
    /** @type {import("vue").PropType<import("@/types").Widget>} */
    type: Object,
    default: undefined,
  },
  context: {
    type: /** @type {import("vue").PropType<import("@/composables/useActivity").ActivityContext | undefined>} */ (
      String
    ),
    default: undefined,
  },
  maxWidth: {
    type: String,
    default: "500px",
  },
  maxHeight: {
    type: String,
    default: "500px",
  },
  width: {
    type: String,
    default: "500px",
  },
  height: {
    type: String,
    default: "500px",
  },
  closable: {
    type: Boolean,
    default: true,
  },
});

const config = computed(() => ({
  maxWidth: props.maxWidth,
  maxHeight: props.maxHeight,
  width: props.width,
  height: props.height,
}));

const [definedWidget] = useDefineWidgets([props?.widget]);
</script>
<style scoped>
.popup-sheet {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.popup-close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  background-color: rgba(var(--v-theme-surface), 0.85);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.popup-body {
  min-height: 0;
}
</style>
