<template>
  <div
    ref="container"
    class="eodash-chart-wrapper"
    :class="{
      'fit-x-layout': isFitX,
      'intrinsic-height-layout': isIntrinsicHeight,
      'intrinsic-width-layout': isIntrinsicWidth,
      maximized: areChartsSeparateLayout,
      'fit-x-maximized': isFitX && areChartsSeparateLayout,
    }"
  >
    <button
      v-if="usedChartData && usedChartSpec"
      v-tooltip="areChartsSeparateLayout ? 'Minimize' : 'Maximize'"
      class="chart-toggle"
      @click="toggleLayout"
    >
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <path :d="toggleIcon" />
      </svg>
    </button>
    <div
      ref="frame"
      class="chart-frame"
      :class="{
        'fit-x-layout': isFitX,
        'intrinsic-height-layout': isIntrinsicHeight,
        'intrinsic-width-layout': isIntrinsicWidth,
      }"
    >
      <eox-chart
        v-if="usedChartData && renderedChartSpec"
        ref="eoxChartRef"
        .spec="toRaw(renderedChartSpec)"
        .dataValues="toRaw(usedChartData)"
        :style="chartStyles"
        :class="{
          'fit-x-layout': isFitX,
          'intrinsic-height-layout': isIntrinsicHeight,
          'intrinsic-width-layout': isIntrinsicWidth,
        }"
        .opt="effectiveVegaEmbedOptions"
        @click:item="onDateChartClick"
        @eox:activity="onChildActivity"
      />
    </div>
    <div
      ref="bindingsEl"
      class="eodash-chart-bindings"
      @change="onBindingsChange"
    />
  </div>
</template>
<script setup>
import "@eox/chart";
import {
  computed,
  toRaw,
  useTemplateRef,
  ref,
  onMounted,
  onBeforeUnmount,
  watch,
  nextTick,
} from "vue";
import { onChartClick } from "./EodashProcess/methods/handling";
import {
  datetime,
  chartData,
  compareChartData,
  chartSpec,
  compareChartSpec,
  areChartsSeparateLayout,
} from "@/store/states";
import { getOverlayParent } from "@/utils";
import { mdiArrowCollapse, mdiArrowExpand } from "@mdi/js";
import {
  useEodashActivity,
  createTransientSuppressor,
} from "@/composables/useActivity";

const EODASH_CHART_SHADOW_STYLE = `
  * {
    box-sizing: border-box !important;
  }
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) {
    display: block !important;
    height: 100% !important;
    overflow-y: hidden !important;
  }
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) #vis,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .chart-container,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed .chart-wrapper {
    height: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow-y: hidden !important;
  }
  :host(:not(.intrinsic-width-layout):not(.fit-x-layout)) {
    width: 100% !important;
    overflow-x: hidden !important;
  }
  :host(:not(.intrinsic-width-layout):not(.fit-x-layout)) #vis,
  :host(:not(.intrinsic-width-layout):not(.fit-x-layout)) .chart-container,
  :host(:not(.intrinsic-width-layout):not(.fit-x-layout)) .vega-embed,
  :host(:not(.intrinsic-width-layout):not(.fit-x-layout)) .vega-embed .chart-wrapper {
    width: 100% !important;
    overflow-x: hidden !important;
  }
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed > canvas,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed > svg,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed > .chart-wrapper > canvas,
  :host(:not(.intrinsic-height-layout):not(.fit-x-layout)) .vega-embed > .chart-wrapper > svg {
    max-height: 100% !important;
  }
  :host(:not(.intrinsic-width-layout)) .vega-embed > canvas,
  :host(:not(.intrinsic-width-layout)) .vega-embed > svg,
  :host(:not(.intrinsic-width-layout)) .vega-embed > .chart-wrapper > canvas,
  :host(:not(.intrinsic-width-layout)) .vega-embed > .chart-wrapper > svg {
    max-width: 100% !important;
  }
  .vega-embed > canvas,
  .vega-embed > svg,
  .vega-embed > .chart-wrapper > canvas,
  .vega-embed > .chart-wrapper > svg {
    display: block !important;
  }
  .vega-embed .vega-actions {
    right: 0 !important;
  }
  .vega-embed .vega-actions::before {
    right: 5px !important;
  }
  .vega-embed .vega-actions::after {
    right: 6px !important;
  }
  .vega-embed .vega-actions .vega-fullscreen,
  .vega-embed > .vega-fullscreen-close {
    display: none !important;
  }
  .vega-bindings:empty {
    display: none !important;
  }
`;

const emitActivity = useEodashActivity();
const chartSuppressor = createTransientSuppressor(
  (event, datum) =>
    event.detail.element === "eox-chart" &&
    event.detail.action === "click:item" &&
    event.detail.payload === datum,
);

/** @param {CustomEvent<{element?: string; action?: string; payload?: object}>} event */
const onChildActivity = (event) => chartSuppressor.intercept(event);

/** @param {Parameters<typeof onChartClick>[0] & Event & {isUser?: boolean}} event */
const onDateChartClick = async (event) => {
  const previousDatetime = datetime.value;
  // The existing handler validates the datum and assigns datetime synchronously
  // before awaiting layer updates. Capture that result, not a later store change.
  const update = onChartClick(event);
  const selectedDatetime = datetime.value;
  const context = enableCompare ? "compare" : "primary";
  if (event.isUser === true && selectedDatetime !== previousDatetime) {
    chartSuppressor.mark(event.detail);
  }
  await update;
  if (event.isUser === true && selectedDatetime !== previousDatetime) {
    emitActivity(
      "date-change",
      {
        source: "chart",
        datetime: selectedDatetime,
        previousDatetime,
      },
      event,
      context,
    );
  }
};

const { enableCompare, vegaEmbedOptions } = defineProps({
  enableCompare: {
    type: Boolean,
    default: false,
  },
  vegaEmbedOptions: {
    /** @type {import("vue").PropType<import("vega-embed").EmbedOptions>} */
    type: Object,
    default() {
      return {
        actions:
          /** @type {import("vega-embed").Actions & { fullscreen?: boolean }} */ ({
            fullscreen: false,
          }),
      };
    },
  },
});

const usedChartData = computed(() => {
  return enableCompare ? compareChartData.value : chartData.value;
});

const usedChartSpec = computed(() => {
  return enableCompare ? compareChartSpec.value : chartSpec.value;
});

/**
 * @param {unknown} mark
 * @returns {boolean}
 */
function isImageMarkValue(mark) {
  if (mark === "image") return true;
  if (mark && typeof mark === "object" && "type" in mark) {
    return /** @type {{ type?: unknown }} */ (mark).type === "image";
  }
  return false;
}

/**
 * @param {unknown} spec
 * @returns {boolean}
 */
function hasImageMark(spec) {
  if (!spec || typeof spec !== "object") return false;
  const record = /** @type {Record<string, unknown>} */ (spec);
  if (isImageMarkValue(record.mark)) return true;
  if (Array.isArray(record.layer)) {
    return record.layer.some(
      (layer) =>
        Boolean(layer) &&
        typeof layer === "object" &&
        isImageMarkValue(/** @type {Record<string, unknown>} */ (layer).mark),
    );
  }
  return false;
}

const isImageChart = computed(() => {
  return hasImageMark(usedChartSpec.value);
});

/**
 * @param {unknown} value
 * @returns {boolean}
 */
function hasExplicitDimension(value) {
  return (
    typeof value === "number" ||
    value === "step" ||
    (typeof value === "object" && value !== null)
  );
}

/**
 * @param {unknown} autosize
 * @returns {unknown}
 */
function getAutosizeType(autosize) {
  if (typeof autosize === "string") return autosize;
  if (autosize && typeof autosize === "object" && "type" in autosize) {
    return /** @type {{ type?: unknown }} */ (autosize).type;
  }
  return undefined;
}

const isFitX = computed(() => {
  const spec = usedChartSpec.value;
  if (!spec || typeof spec !== "object") return false;
  const record = /** @type {Record<string, unknown>} */ (spec);
  return getAutosizeType(record.autosize) === "fit-x" && isImageChart.value;
});

const isMultiView = computed(() => {
  const spec = usedChartSpec.value;
  if (!spec || typeof spec !== "object") return false;
  const record = /** @type {Record<string, unknown>} */ (spec);
  return (
    "vconcat" in record ||
    "hconcat" in record ||
    "concat" in record ||
    "facet" in record ||
    "repeat" in record
  );
});

/**
 * Multi-view compositions (vconcat/hconcat/concat/facet/repeat), explicit numeric/step
 * heights, and non-image specs with `autosize` of `"pad"`, `"none"`, or `"fit-x"` cannot
 * use `height: "container"` without Vega-Lite dropping `.fit-y`.
 */
const isIntrinsicHeight = computed(() => {
  if (isFitX.value) return false;
  const spec = usedChartSpec.value;
  if (!spec || typeof spec !== "object") return false;
  const record = /** @type {Record<string, unknown>} */ (spec);
  if (hasExplicitDimension(record.height)) {
    return true;
  }
  const autosizeType = getAutosizeType(record.autosize);
  if (
    autosizeType === "pad" ||
    autosizeType === "none" ||
    autosizeType === "fit-x"
  ) {
    return true;
  }
  return isMultiView.value;
});

/**
 * Specs with explicit non-container width or multi-view compositions without `width: "container"`
 * render at their natural pixel width and scroll horizontally instead of compressing `<canvas>`.
 */
const isIntrinsicWidth = computed(() => {
  if (isFitX.value) return false;
  const spec = usedChartSpec.value;
  if (!spec || typeof spec !== "object") return false;
  const record = /** @type {Record<string, unknown>} */ (spec);
  if (hasExplicitDimension(record.width)) {
    return true;
  }
  return isMultiView.value && record.width !== "container";
});

const hasBindings = computed(() => {
  const spec = usedChartSpec.value;
  if (!spec) return false;

  // Recursively search for any object with a 'bind' key that represents a physical UI input
  let found = false;
  /** @param {unknown} obj */
  const searchBindings = (obj) => {
    if (found || !obj || typeof obj !== "object") return;
    const record = /** @type {Record<string, unknown>} */ (obj);

    // UI bindings that take up physical DOM space are objects with an 'input' property.
    if (
      "bind" in record &&
      typeof record.bind === "object" &&
      record.bind !== null &&
      "input" in record.bind
    ) {
      found = true;
      return;
    }
    Object.values(record).forEach(searchBindings);
  };
  searchBindings(spec);
  return found;
});

/** @type {import("vue").Ref<import("vega-embed").VisualizationSpec | null>} */
const renderedChartSpec = ref(null);
const containerEl = useTemplateRef("container");
const frameEl = useTemplateRef("frame");
const bindingsEl = useTemplateRef("bindingsEl");
const eoxChartRef =
  /** @type {Readonly<import("vue").ShallowRef<import("@eox/chart").EOxChart | null>>} */ (
    useTemplateRef("eoxChartRef")
  );

/**
 * Disable Vega's built-in fullscreen menu item across all eodash charts so users rely on
 * eodash's own maximize toggle (which preserves tooltips and dashboard interactions).
 * @param {import("vega-embed").EmbedOptions} options
 * @returns {import("vega-embed").EmbedOptions}
 */
function normalizeEmbedActions(options) {
  if (options.actions === true) {
    return {
      ...options,
      actions:
        /** @type {import("vega-embed").Actions & { fullscreen?: boolean }} */ ({
          fullscreen: false,
        }),
    };
  }
  if (typeof options.actions === "object" && options.actions !== null) {
    const currentActions =
      /** @type {import("vega-embed").Actions & { fullscreen?: boolean }} */ (
        options.actions
      );
    if (currentActions.fullscreen !== false) {
      return {
        ...options,
        actions:
          /** @type {import("vega-embed").Actions & { fullscreen?: boolean }} */ ({
            ...currentActions,
            fullscreen: false,
          }),
      };
    }
  }
  return options;
}

const effectiveVegaEmbedOptions = computed(() => {
  const normalizedOptions = normalizeEmbedActions(vegaEmbedOptions);
  if (
    hasBindings.value &&
    bindingsEl.value &&
    normalizedOptions.bind === undefined
  ) {
    return {
      ...normalizedOptions,
      bind: bindingsEl.value,
    };
  }
  return normalizedOptions;
});

watch(
  [hasBindings, usedChartData, usedChartSpec],
  ([hasBind, data, spec]) => {
    if ((!hasBind || !data || !spec) && bindingsEl.value) {
      bindingsEl.value.replaceChildren();
    }
  },
  { flush: "post" },
);

/** @param {Event & { isUser?: boolean }} event */
function onBindingsChange(event) {
  if (!event.isTrusted && event.isUser !== true) return;
  const target = event.target;
  if (!(
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  )) {
    return;
  }
  const value =
    target instanceof HTMLInputElement && target.type === "checkbox"
      ? target.checked
      : target.value;
  const dispatchTarget = eoxChartRef.value ?? containerEl.value;
  if (!dispatchTarget) return;
  dispatchTarget.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail: {
        element: "eox-chart",
        action: "change:binding",
        payload: {
          name:
            target.getAttribute("name") ||
            target.getAttribute("id") ||
            target.className,
          value,
        },
        originalEvent: event,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** @param {HTMLElement | null} chartNode */
function ensureShadowStyles(chartNode) {
  if (!chartNode?.shadowRoot) return;
  if (!chartNode.shadowRoot.querySelector("#eodash-chart-styles")) {
    const style = document.createElement("style");
    style.id = "eodash-chart-styles";
    style.textContent = EODASH_CHART_SHADOW_STYLE;
    chartNode.shadowRoot.appendChild(style);
  }
}

watch(
  eoxChartRef,
  (el) => {
    ensureShadowStyles(el);
  },
  { flush: "post" },
);

/**
 * @param {unknown} data
 * @param {unknown} spec
 * @returns {string | null}
 */
function getImageUrl(data, spec) {
  let url = findUrlInArray(data);
  if (url) return url;

  if (spec && typeof spec === "object" && "data" in spec) {
    const specData = /** @type {{ data?: { values?: unknown } }} */ (spec).data;
    if (specData && Array.isArray(specData.values)) {
      url = findUrlInArray(specData.values);
      if (url) return url;
    }
  }
  return null;
}

/**
 * @param {unknown} arr
 * @returns {string | null}
 */
function findUrlInArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const firstItem = /** @type {Record<string, unknown> | null} */ (arr[0]);
  if (!firstItem || typeof firstItem !== "object") return null;
  for (const key of Object.keys(firstItem)) {
    const val = firstItem[key];
    if (
      typeof val === "string" &&
      (val.startsWith("http") || val.startsWith("/"))
    ) {
      return val;
    }
  }
  return null;
}

const aspectRatio = ref(1.414); // Sensible fallback (A4 ratio)
const containerWidth = ref(400); // Default placeholder

watch(
  [usedChartData, usedChartSpec],
  ([newData, newSpec]) => {
    const url = getImageUrl(newData, newSpec);
    if (!url) return;

    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        aspectRatio.value = img.naturalHeight / img.naturalWidth;
      }
    };
    img.src = url;
  },
  { immediate: true },
);

const dynamicFitHeight = computed(() => {
  return Math.round(containerWidth.value * aspectRatio.value);
});

/** @param {number} [measuredWidth] */
function updateWidth(measuredWidth) {
  const el = containerEl.value;
  if (el) {
    const frame = frameEl.value ?? el.querySelector(".chart-frame");
    const rawWidth =
      typeof measuredWidth === "number" && measuredWidth > 0
        ? Math.floor(measuredWidth)
        : Math.floor((frame ? frame.clientWidth : el.clientWidth) || 400);
    const newWidth = rawWidth || 400;
    if (Math.abs(containerWidth.value - newWidth) > 2) {
      containerWidth.value = newWidth;
    }
  }
}

watch(
  [
    usedChartSpec,
    aspectRatio,
    () => (isFitX.value ? dynamicFitHeight.value : 0),
  ],
  ([newSpec]) => {
    if (!newSpec) {
      renderedChartSpec.value = null;
      return;
    }

    // Create a deep copy so we can safely mutate it
    const adjustedSpec =
      /** @type {import("vega-embed").VisualizationSpec & Record<string, unknown>} */ (
        JSON.parse(JSON.stringify(newSpec))
      );

    const specRecord = /** @type {Record<string, unknown>} */ (newSpec);
    if (hasExplicitDimension(specRecord.width)) {
      adjustedSpec.width = specRecord.width;
    } else if (!isIntrinsicWidth.value) {
      adjustedSpec.width = "container";
    }

    if (isFitX.value) {
      adjustedSpec.height = dynamicFitHeight.value;
    } else if (hasExplicitDimension(specRecord.height)) {
      adjustedSpec.height = specRecord.height;
    } else if (!isIntrinsicHeight.value) {
      adjustedSpec.height = "container";
    }

    // Defer until next DOM update so container styles and bindings slot ref are ready
    // before Vega measures containerSize().
    nextTick(() => {
      renderedChartSpec.value = adjustedSpec;
    });
  },
  { immediate: true },
);

/** @type {MutationObserver | null} */
let overlayObserver = null;
/** @type {ResizeObserver | null} */
let frameResizeObserver = null;

onMounted(() => {
  const el = containerEl.value;
  if (!el) return;

  updateWidth();

  if (typeof ResizeObserver !== "undefined" && frameEl.value) {
    frameResizeObserver = new ResizeObserver((entries) => {
      if (!isFitX.value) return;
      const entry = entries[0];
      updateWidth(entry ? entry.contentRect.width : undefined);
    });
    frameResizeObserver.observe(frameEl.value);
  }

  ensureShadowStyles(eoxChartRef.value);

  // For mobile view, handle overlay display changes
  const overlay = getOverlayParent(el);
  if (!overlay) return;

  overlayObserver = new MutationObserver(() => {
    const style = getComputedStyle(overlay);
    const visible = style.display !== "none";
    if (visible) {
      updateWidth();
    }
  });

  overlayObserver.observe(overlay, {
    attributes: true,
    attributeFilter: ["style", "class"],
  });
});

onBeforeUnmount(() => {
  frameResizeObserver?.disconnect();
  overlayObserver?.disconnect();
});

const chartStyles = computed(() => {
  if (isFitX.value) {
    return {
      "--fit-height": `${dynamicFitHeight.value}px`,
      height: `${dynamicFitHeight.value}px`,
      width: "100%",
    };
  }
  return {
    height: isIntrinsicHeight.value ? "auto" : "100%",
    width: isIntrinsicWidth.value ? "max-content" : "100%",
    ...(isIntrinsicWidth.value ? { minWidth: "100%" } : {}),
  };
});

const toggleIcon = computed(() =>
  areChartsSeparateLayout.value ? mdiArrowCollapse : mdiArrowExpand,
);

function toggleLayout() {
  areChartsSeparateLayout.value = !areChartsSeparateLayout.value;
}
</script>

<style>
/* Lock standalone/fullscreen panel against scrollbar hysteresis on responsive container charts */
.bg-surface:not(:has(.eodash-process-container)):has(
    .eodash-chart-wrapper:not(.fit-x-layout):not(.intrinsic-height-layout)
  ) {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Keep vertical scrolling with stable scrollbar gutter for aspect-ratio or multi-view charts */
.bg-surface:not(:has(.eodash-process-container)):has(
    .eodash-chart-wrapper.fit-x-layout
  ),
.bg-surface:not(:has(.eodash-process-container)):has(
    .eodash-chart-wrapper.intrinsic-height-layout
  ) {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
}
</style>

<style scoped>
.eodash-chart-wrapper {
  position: relative;
  height: 100%;
  flex: 1 1 0;
  min-height: 180px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.eodash-chart-wrapper.fit-x-layout,
.eodash-chart-wrapper.intrinsic-height-layout {
  height: auto !important;
  flex: none;
  overflow: visible;
}
.eodash-chart-wrapper.fit-x-maximized {
  padding: 16px 10%;
  align-items: center;
  background: rgba(0, 0, 0, 0.03);
  box-sizing: border-box;
}

.chart-frame {
  position: relative;
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  contain: size layout;
  box-sizing: border-box;
}
.chart-frame.fit-x-layout {
  height: auto !important;
  flex: none;
  min-height: 180px;
  overflow: visible;
  contain: none;
}
.chart-frame.intrinsic-height-layout {
  height: auto !important;
  flex: none;
  min-height: 0;
  overflow-y: hidden;
  contain: none;
}
.chart-frame.intrinsic-width-layout {
  overflow-x: auto;
  scrollbar-width: thin;
  contain: none;
}
.eodash-chart-wrapper.fit-x-maximized .chart-frame {
  width: 100%;
  max-width: 900px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  background: white;
  border-radius: 8px;
}

eox-chart {
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  display: block;
  overflow: hidden;
}
eox-chart.fit-x-layout {
  flex: none;
  height: var(--fit-height) !important;
}
eox-chart.intrinsic-height-layout {
  flex: none;
  height: auto !important;
  overflow: visible;
}
eox-chart.intrinsic-width-layout {
  width: max-content !important;
  min-width: 100%;
  overflow: visible;
}

.eodash-chart-bindings {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  padding: 4px 12px 6px;
  box-sizing: border-box;
  background: transparent;
  border-radius: 6px;
  z-index: 2;
}
.eodash-chart-bindings:empty {
  display: none;
}
.eodash-chart-bindings :deep(.vega-bind) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  font-size: 0.85rem;
}
.eodash-chart-bindings :deep(select),
.eodash-chart-bindings :deep(input) {
  appearance: auto;
  max-width: 100%;
  padding: 2px 6px;
  border: 1px solid rgba(var(--v-theme-on-surface, 0, 0, 0), 0.25);
  border-radius: 4px;
  background-color: transparent;
  color: rgb(var(--v-theme-on-surface, 0, 0, 0));
}

.chart-toggle {
  position: absolute;
  top: 8px;
  right: 46px;
  z-index: 2;
  cursor: pointer;
}
</style>
