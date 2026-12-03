<template>
  <span class="d-flex flex-column">
    <eox-layercontrol
      v-if="showControls"
      :key="mapElement"
      :style="cssVars"
      :for="mapElement"
      .tools="tools"
      .colormapRegistry="colormapRegistry"
      .showLayerZoomState="true"
      .customEditorInterfaces="bandsEditorInterface"
      toolsAsList="true"
      @datetime:updated="debouncedHandleDateTime"
      @layerConfig:change="onLayerConfigChange"
      @eox:activity="onChildActivity"
      @layerchange="onLayerControlChange"
      @change="onLayerControlChange"
      @input="onLayerControlChange"
    >
      <span
        slot="layerstitle"
        class="d-flex justify-space-between align-center ma-2 pa-2 flex-shrink-0"
      >
        <span class="d-flex align-center">
          <h4 v-if="title">{{ title }}</h4>
          <v-btn
            v-if="hasCustomLayerState"
            v-tooltip="'Reset layers to default'"
            :icon="[mdiRestore]"
            density="compact"
            size="small"
            variant="text"
            class="ml-1"
            @click="resetLayersCustomization"
          />
        </span>
        <EodashLayoutSwitcher
          v-if="enableLayoutSwitcher"
          :target="layoutTarget"
          :icon="layoutIcon"
        />
      </span>
    </eox-layercontrol>
  </span>
</template>
<script setup>
import "color-legend-element";
import "@eox/timecontrol";
import { computed, onBeforeUnmount } from "vue";
import { datetime, mapEl, mapCompareEl } from "@/store/states";
import { assignLayers } from "@/store/actions";
import { registerProjections } from "@/eodashSTAC/projection";
import { eodashCollections, eodashCompareCollections } from "@/store/stac";
import {
  baselineCompareLayerConfigDefaults,
  baselineLayerConfigDefaults,
  layerControlFormValue,
  layerControlFormValueCompare,
  layerStateChangeTrigger,
  layerStateChangeTriggerCompare,
  restoredCompareLayersState,
  restoredLayersState,
} from "@/utils/states";
import {
  findReaderByLayerId,
  getLayerCollectionPrefix,
} from "@eodash/stac/helpers";
import { ANALYSIS_GROUP, updateIndicatorLayers } from "@/eodashSTAC/layers";
import { updateGeoZarrBands, updateLayerUrl } from "@/eodashSTAC/helpers";
import { storeToRefs } from "pinia";
import { useSTAcStore } from "@/store/stac";
import { bandsEditorInterface } from "@/utils/bands-editor";
import { computeMapLayersDelta } from "@/utils/layer-delta-helpers";
import {
  getFlatLayers,
  resolveDefaultLayerDatetime,
  toShortLayerKey,
} from "@/utils/layer-state-helpers";
import EodashLayoutSwitcher from "^/EodashLayoutSwitcher.vue";
import { mdiRestore, mdiViewDashboard } from "@mdi/js";
import { useEodashActivity } from "@/composables/useActivity";

const emitActivity = useEodashActivity();

/** @param {CustomEvent<{element?: string; action?: string}>} event */
const onChildActivity = (event) => {
  const handledLayerAction =
    event.detail.element === "eox-layercontrol" &&
    ["layerConfig:change", "datetime:updated"].includes(
      event.detail.action ?? "",
    );
  const handledFormChange =
    event.detail.element === "eox-jsonform" &&
    event.detail.action === "change" &&
    event
      .composedPath()
      .some(
        (node) =>
          node instanceof Element &&
          node.localName === "eox-layercontrol-layer-config",
      );
  if (handledLayerAction || handledFormChange) event.stopPropagation();
};

if (!customElements.get("eox-layercontrol")) {
  await import("@eox/layercontrol");
}
if (!customElements.get("eox-jsonform")) {
  await import("@eox/jsonform");
}

const props = defineProps({
  /** Which map instance this control is bound to. Use `"second"` in a compare-mode layout. */
  map: {
    /** @type {import("vue").PropType<"first" | "second">} */
    //@ts-expect-error todo
    type: String,
    default: "first",
  },
  /** Tool tabs shown inside `eox-layercontrol`. Remove entries to hide individual tabs. */
  tools: {
    type: /** @type {import("vue").PropType<string[]>} */ (Array),
    default: () => ["datetime", "info", "config", "legend", "opacity"],
  },
  /** Heading rendered above the layer list. Set to `false` to hide it. */
  title: {
    type: /** @type {import("vue").PropType<string | false>} */ ([
      String,
      Boolean,
    ]),
    default: "Layers",
  },
  /** CSS custom-property overrides forwarded to the underlying `eox-layercontrol` element via its `style` attribute. */
  cssVars: {
    type: /** @type {import("vue").PropType<Record<string, string>>} */ (
      Object
    ),
    default: () => ({}),
  },
  layoutIcon: {
    type: String,
    default: mdiViewDashboard,
  },
  layoutTarget: {
    type: String,
  },
  /** Milliseconds to wait before applying a datetime change from the layer control. */
  datetimeDebounce: {
    /** @type {import("vue").PropType<number>} */
    type: Number,
    default: 500,
  },
});

const enableLayoutSwitcher = computed(
  () => !!props.layoutTarget && !!props.layoutIcon,
);

const { selectedCompareStac, selectedStac, colormapRegistry } =
  storeToRefs(useSTAcStore());

const showControls = computed(() => {
  if (props.map === "second") {
    return mapCompareEl.value !== null && selectedCompareStac.value !== null;
  }
  return mapEl.value !== null && selectedStac.value !== null;
});

const eodashCols =
  props.map === "second" ? eodashCompareCollections : eodashCollections;
const mapElement = props.map === "second" ? mapCompareEl : mapEl;

const isSecondMap = computed(() => props.map === "second");

/**
 * Returns the relevant refs and element targets based on whether the widget is for the second (compare) map.
 * @param {boolean} isCompare
 */
const getMapLayerContext = (isCompare) => {
  const store = useSTAcStore();
  return isCompare
    ? {
        trigger: layerStateChangeTriggerCompare,
        restoredState: restoredCompareLayersState,
        mapElement: mapCompareEl.value,
        formValue: layerControlFormValueCompare,
        baselineDefaults: baselineCompareLayerConfigDefaults,
        collections: eodashCompareCollections,
        stac: store.selectedCompareStac,
        timeOrItem: store.selectedCompareItem ?? datetime.value,
        /** @type {import("@/types").LayersEventBusKeys} */
        updateEvent: "compareLayers:updated",
      }
    : {
        trigger: layerStateChangeTrigger,
        restoredState: restoredLayersState,
        mapElement: mapEl.value,
        formValue: layerControlFormValue,
        baselineDefaults: baselineLayerConfigDefaults,
        collections: eodashCollections,
        stac: store.selectedStac,
        timeOrItem: store.selectedItem ?? datetime.value,
        /** @type {import("@/types").LayersEventBusKeys} */
        updateEvent: "layers:updated",
      };
};

const onLayerControlChange = () => {
  const ctx = getMapLayerContext(isSecondMap.value);
  ctx.trigger.value++;
};

const hasCustomLayerState = computed(() => {
  const ctx = getMapLayerContext(isSecondMap.value);
  void ctx.trigger.value;
  if (ctx.restoredState.value && Object.keys(ctx.restoredState.value).length) {
    return true;
  }
  if (!ctx.mapElement) return false;
  const delta = computeMapLayersDelta(
    ctx.mapElement,
    ctx.formValue.value,
    ctx.baselineDefaults.value,
  );
  return Object.keys(delta).length > 0;
});

const resetLayersCustomization = async () => {
  const ctx = getMapLayerContext(isSecondMap.value);
  ctx.restoredState.value = null;
  ctx.formValue.value = {};
  ctx.baselineDefaults.value = {};
  for (const reader of ctx.collections) {
    reader?.clearLayerConfig?.();
  }
  if (ctx.stac && ctx.mapElement) {
    await updateIndicatorLayers(ctx.mapElement, {
      readers: ctx.collections,
      stac: ctx.stac,
      timeOrItem: ctx.timeOrItem,
      event: ctx.updateEvent,
    });
    for (const layerDef of getFlatLayers(ctx.mapElement.layers ?? [])) {
      const id = layerDef?.properties?.id;
      if (!id) continue;
      const olLayer = ctx.mapElement.getLayerById?.(id);
      if (olLayer) {
        const defaultVis =
          layerDef.properties?.defaultVisible ??
          layerDef.properties?.visible ??
          true;
        const defaultOp =
          layerDef.properties?.defaultOpacity ??
          layerDef.properties?.opacity ??
          1;
        olLayer.setVisible?.(defaultVis);
        olLayer.setOpacity?.(defaultOp);
      }
    }
  }
  ctx.trigger.value++;
};

/** @param {CustomEvent<{layer:import('ol/layer').Layer; datetime:string;}>} evt */
const handleDatetimeUpdate = async (evt) => {
  const { layer, datetime: nextDatetime } = evt.detail;
  const ctx = getMapLayerContext(isSecondMap.value);
  const layerId = layer.get("id");
  const jsonDef = layer.get("_jsonDefinition");
  const priorDefaultDt =
    jsonDef?.properties?.defaultDatetime ??
    resolveDefaultLayerDatetime(jsonDef);

  // a time slice inside the layer's own store, which eox-layercontrol already switched
  if (layer.get("layerDatetime")?.sliceMap) {
    if (jsonDef?.properties?.layerDatetime) {
      if (
        jsonDef.properties.defaultDatetime === undefined &&
        priorDefaultDt !== undefined
      ) {
        jsonDef.properties.defaultDatetime = priorDefaultDt;
      }
      jsonDef.properties.layerDatetime.currentStep = nextDatetime;
    }
    ctx.trigger.value++;
    return;
  }

  const ec = findReaderByLayerId(eodashCols, layerId);
  if (!ec) return;

  const { layers: updatedLayers, projections } = await ec.updateLayers(
    nextDatetime,
    layerId,
    mapElement.value?.layers ?? [],
  );
  if (!updatedLayers.length) return;

  await registerProjections(projections);

  const prefix = getLayerCollectionPrefix(layerId);
  for (const nextLayer of getFlatLayers(updatedLayers)) {
    if (
      prefix &&
      getLayerCollectionPrefix(nextLayer?.properties?.id) === prefix &&
      priorDefaultDt !== undefined
    ) {
      nextLayer.properties = nextLayer.properties || {};
      nextLayer.properties.defaultDatetime = priorDefaultDt;
    }
  }

  const group = updatedLayers.find((l) => l?.properties?.id === ANALYSIS_GROUP);
  const dataLayers = group?.type === "Group" ? group.layers : undefined;

  if (dataLayers?.length) {
    // Add expand to all analysis layers
    dataLayers.forEach((dl) => {
      //@ts-expect-error properties is optional upstream, always built here
      dl.properties.layerControlExpand = true;
      //@ts-expect-error properties is optional upstream, always built here
      dl.properties.layerControlToolsExpand = true;
    });
    await assignLayers(
      mapElement.value,
      updatedLayers,
      props.map === "second" ? "compareLayertime:updated" : "layertime:updated",
    );
    ctx.trigger.value++;
  }
};

// -----  debounce logic
/** @type {NodeJS.Timeout | undefined} */
let timeout;
/** @type {NodeJS.Timeout | undefined} */
let layerConfigTimeout;

/**
 * @param {CustomEvent<{layer:import('ol/layer').Layer; datetime:string;}> & {isUser?: boolean}} evt
 **/
const debouncedHandleDateTime = (evt) => {
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    handleDatetimeUpdate(evt);
    if (evt.isUser === true) {
      emitActivity(
        "layer-config-change",
        {
          source: "layer-control",
          field: "datetime",
          layerId: evt.detail.layer.get("id"),
          layerTitle: evt.detail.layer.get("title"),
          datetime: evt.detail.datetime,
        },
        evt,
        props.map === "second" ? "compare" : "primary",
      );
    }
  }, props.datetimeDebounce);
};
// ------
/**
 *
 * @param {Event & {isUser?: boolean; detail:{layer:import("ol/layer").Layer;jsonformValue:Record<string,any>}}} evt
 */
const onLayerConfigChange = (evt) => {
  updateGeoZarrBands(
    evt.detail.layer,
    evt.detail.jsonformValue,
    mapElement.value,
  );

  const { layer, jsonformValue } = evt.detail;

  clearTimeout(layerConfigTimeout);
  layerConfigTimeout = setTimeout(() => {
    updateLayerUrl(layer, jsonformValue);
  }, 300);

  // remember the selection on the collection that built the layer, so it
  // survives a time/item rebuild
  const layerConfig = layer.get("_jsonDefinition")?.properties?.layerConfig;
  findReaderByLayerId(eodashCols, layer.get("id"))?.persistLayerConfig(
    layerConfig,
    jsonformValue,
  );

  const layerId = layer.get("id");
  if (layerId) {
    const shortKey = toShortLayerKey(layerId);
    const targetBaseline =
      props.map === "second"
        ? baselineCompareLayerConfigDefaults
        : baselineLayerConfigDefaults;
    const targetRestored =
      props.map === "second"
        ? restoredCompareLayersState.value
        : restoredLayersState.value;
    const hasRestoredConfig = !!(
      targetRestored?.[shortKey]?.config || targetRestored?.[layerId]?.config
    );

    // Capture the first emitted form values as baseline defaults if not already captured from schema
    // and not already seeded by a URL restore
    if (
      !targetBaseline.value[layerId] &&
      !targetBaseline.value[shortKey] &&
      !hasRestoredConfig
    ) {
      targetBaseline.value[layerId] = { ...evt.detail.jsonformValue };
      targetBaseline.value[shortKey] = { ...evt.detail.jsonformValue };
    } else if (!hasRestoredConfig && targetBaseline.value[shortKey]) {
      // Fill in any properties emitted by json-editor that were not declared with explicit `default` in schema
      for (const [k, v] of Object.entries(evt.detail.jsonformValue ?? {})) {
        if (!(k in targetBaseline.value[shortKey])) {
          targetBaseline.value[shortKey][k] = v;
        }
        if (
          targetBaseline.value[layerId] &&
          !(k in targetBaseline.value[layerId])
        ) {
          targetBaseline.value[layerId][k] = v;
        }
      }
    }

    if (props.map === "second") {
      layerControlFormValueCompare.value = {
        ...layerControlFormValueCompare.value,
        [layerId]: evt.detail.jsonformValue,
      };
      layerStateChangeTriggerCompare.value++;
    } else {
      layerControlFormValue.value = {
        ...layerControlFormValue.value,
        [layerId]: evt.detail.jsonformValue,
      };
      layerStateChangeTrigger.value++;
    }
  }
  if (evt.isUser === true) {
    emitActivity(
      "layer-config-change",
      {
        source: "layer-control",
        field: "config",
        layerId: layer.get("id"),
        layerTitle: layer.get("title"),
        config: jsonformValue,
      },
      evt,
      props.map === "second" ? "compare" : "primary",
    );
  }
};

onBeforeUnmount(() => {
  clearTimeout(timeout);
  clearTimeout(layerConfigTimeout);
});
</script>
<style scoped>
eox-layercontrol {
  overflow: auto;
}
</style>
