<template>
  <span class="d-flex flex-column">
    <eox-layercontrol
      v-if="showControls"
      :key="layerControlRevision"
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
      @layerchange="onVisibilityChange"
      @input="onOpacityInput"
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
            aria-label="Reset layers to default"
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
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { datetime, mapEl, mapCompareEl } from "@/store/states";
import { assignLayers } from "@/store/actions";
import { registerProjections } from "@/eodashSTAC/projection";
import { eodashCollections, eodashCompareCollections } from "@/store/stac";
import { clearLayerCustomizations, layerPanelState } from "@/utils/states";
import { findReaderByLayerId } from "@eodash/stac/helpers";
import {
  ANALYSIS_GROUP,
  CATALOG_GROUP,
  PROCESS_GROUP,
  buildIndicatorLayers,
  formatIndicatorLayersForGlobe,
} from "@/eodashSTAC/layers";
import { useMosaicState } from "@/eodashSTAC/mosaic";
import { updateGeoZarrBands, updateLayerUrl } from "@/eodashSTAC/helpers";
import { storeToRefs } from "pinia";
import { useSTAcStore } from "@/store/stac";
import { bandsEditorInterface } from "@/utils/bands-editor";
import { syncMapLayersDelta } from "@/utils/layer-delta-helpers";
import {
  applyRestoredLayerProperties,
  ensureLayerBaselineDatetime,
  getFlatLayers,
  recordLayerConfigEdit,
  retainLayerDatetimeBaseline,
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
const layerControlRevision = ref(0);
watch(mapElement, () => layerControlRevision.value++);

const isSecondMap = computed(() => props.map === "second");

/**
 * Returns the relevant refs and element targets based on whether the widget is for the second (compare) map.
 * @param {boolean} isCompare
 */
const getMapLayerContext = (isCompare) => {
  const store = useSTAcStore();
  return isCompare
    ? {
        panel: layerPanelState.compare,
        mapElement: mapCompareEl.value,
        collections: eodashCompareCollections,
        stac: store.selectedCompareStac,
        timeOrItem: store.selectedCompareItem ?? datetime.value,
        /** @type {import("@/types").LayersEventBusKeys} */
        updateEvent: "compareLayers:updated",
      }
    : {
        panel: layerPanelState.main,
        mapElement: mapEl.value,
        collections: eodashCollections,
        stac: store.selectedStac,
        timeOrItem: store.selectedItem ?? datetime.value,
        /** @type {import("@/types").LayersEventBusKeys} */
        updateEvent: "layers:updated",
      };
};

const onLayerControlChange = () => {
  const ctx = getMapLayerContext(isSecondMap.value);
  syncMapLayersDelta(ctx.mapElement, ctx.panel);
};

/** @param {CustomEvent} event */
const onVisibilityChange = (event) => {
  // LayerControl also reports group-length changes, without a layer in detail.
  if (event.detail) onLayerControlChange();
};

/** @param {Event} event */
const onOpacityInput = (event) => {
  if (
    event
      .composedPath()
      .some(
        (element) =>
          element instanceof HTMLInputElement &&
          !!element.closest('[slot="opacity-content"]'),
      )
  )
    onLayerControlChange();
};

const hasCustomLayerState = computed(
  () => !!getMapLayerContext(isSecondMap.value).panel.overrides.value,
);

/** @param {Event} [event] */
const resetLayersCustomization = async (event) => {
  const ctx = getMapLayerContext(isSecondMap.value);
  if (ctx.panel.resetting.value || !ctx.stac || !ctx.mapElement) return;
  ctx.panel.resetting.value = true;
  clearTimeout(timeout);
  clearTimeout(layerConfigTimeout);
  clearLayerCustomizations(isSecondMap.value);
  if (!isSecondMap.value) {
    useMosaicState().latestLayer.value = null;
  }
  try {
    for (const reader of ctx.collections) reader.clearLayerConfig();
    const { layers } = await buildIndicatorLayers(ctx.mapElement, {
      readers: ctx.collections,
      stac: ctx.stac,
      timeOrItem: ctx.timeOrItem,
    });
    if (getMapLayerContext(isSecondMap.value).stac !== ctx.stac) return;
    // Reusing an OL layer with the same definition does not reset runtime
    // changes to its source or style. Keep unrelated catalog and process layers,
    // restoring their group visibility to clean defaults.
    const retainedLayers = ctx.mapElement.layers.filter(
      ({ properties }) =>
        properties?.id === CATALOG_GROUP || properties?.id === PROCESS_GROUP,
    );
    for (const group of retainedLayers) {
      const defaultVis = group.properties?.defaultVisible ?? true;
      group.visible = defaultVis;
      if (group.properties) {
        group.properties.visible = defaultVis;
      }
    }
    const processLayers = retainedLayers.filter(
      ({ properties }) => properties?.id === PROCESS_GROUP,
    );
    const rebuiltLayers = formatIndicatorLayersForGlobe(ctx.mapElement, [
      ...layers,
      ...processLayers,
    ]);
    await assignLayers(ctx.mapElement, retainedLayers);
    await assignLayers(ctx.mapElement, rebuiltLayers, ctx.updateEvent);
    for (const layerDef of getFlatLayers(rebuiltLayers)) {
      const id = layerDef?.properties?.id;
      if (!id) continue;
      const isRetainedChild =
        id !== CATALOG_GROUP &&
        id !== PROCESS_GROUP &&
        retainedLayers.some(
          (group) =>
            group.type === "Group" &&
            getFlatLayers(group.layers).some((l) => l.properties?.id === id),
        );
      if (isRetainedChild) continue;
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
        if (layerDef.type !== "Group") {
          olLayer.setOpacity?.(defaultOp);
        }
      }
    }
    // LayerControl caches group visibility and editor state independently.
    layerControlRevision.value++;
    emitActivity(
      "layer-config-change",
      {
        source: "layer-control",
        field: "reset",
      },
      event,
      props.map === "second" ? "compare" : "primary",
    );
  } finally {
    ctx.panel.resetting.value = false;
  }
};

/** @param {CustomEvent<{layer:import('ol/layer').Layer; datetime:string;}>} evt */
const handleDatetimeUpdate = async (evt) => {
  const { layer, datetime: nextDatetime } = evt.detail;
  const ctx = getMapLayerContext(isSecondMap.value);
  if (ctx.panel.resetting.value) return;
  const layerId = layer.get("id");
  const shortKey = toShortLayerKey(layerId);
  const jsonDef = layer.get("_jsonDefinition");
  const olLayerDatetime = layer.get("layerDatetime");
  const priorDefaultDt = ensureLayerBaselineDatetime(
    ctx.panel,
    shortKey,
    jsonDef,
    olLayerDatetime,
  );

  // a time slice inside the layer's own store, which eox-layercontrol already switched
  if (olLayerDatetime?.sliceMap) {
    if (jsonDef?.properties) {
      if (!jsonDef.properties.layerDatetime) {
        jsonDef.properties.layerDatetime = { currentStep: nextDatetime };
      } else {
        jsonDef.properties.layerDatetime.currentStep = nextDatetime;
      }
      if (
        jsonDef.properties.defaultDatetime === undefined &&
        priorDefaultDt !== undefined
      ) {
        jsonDef.properties.defaultDatetime = priorDefaultDt;
      }
      delete jsonDef.properties._restoredGeoZarrDatetime;
    }
    onLayerControlChange();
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

  if (getMapLayerContext(isSecondMap.value).stac !== ctx.stac) return;
  retainLayerDatetimeBaseline(updatedLayers, layerId, priorDefaultDt);
  const overrides = {
    ...ctx.panel.overrides.value,
    [shortKey]: {
      ...ctx.panel.overrides.value?.[shortKey],
      datetime: nextDatetime,
    },
  };
  applyRestoredLayerProperties(updatedLayers, overrides, ctx.panel);

  const group = updatedLayers.find((l) => l?.properties?.id === ANALYSIS_GROUP);
  const dataLayers = group?.type === "Group" ? group.layers : undefined;

  if (dataLayers?.length) {
    // Keep analysis layers expanded across interactive per-layer datetime changes
    for (const dl of dataLayers) {
      if (dl.properties) {
        dl.properties.layerControlExpand = true;
        dl.properties.layerControlToolsExpand = true;
      }
    }
    await assignLayers(
      mapElement.value,
      updatedLayers,
      props.map === "second" ? "compareLayertime:updated" : "layertime:updated",
    );
    onLayerControlChange();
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
  const { panel } = getMapLayerContext(isSecondMap.value);
  if (panel.resetting.value) return;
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
  if (!layerId) return;

  recordLayerConfigEdit(panel, layerId, jsonformValue, {
    isAutofillGeoZarr: Boolean(
      layerConfig?.autofill &&
      layer.get("_jsonDefinition")?.source?.type === "GeoZarr",
    ),
  });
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
  onLayerControlChange();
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
