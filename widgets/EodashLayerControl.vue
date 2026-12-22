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
    >
      <span
        slot="layerstitle"
        class="d-flex justify-space-between ma-2 pa-2 flex-shrink-0"
      >
        <h4 v-if="title">{{ title }}</h4>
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
import { mapEl, mapCompareEl } from "@/store/states";
import { assignLayers } from "@/store/actions";
import { registerProjections } from "@/eodashSTAC/projection";
import { eodashCollections, eodashCompareCollections } from "@/store/stac";
import {
  layerControlFormValue,
  layerControlFormValueCompare,
} from "@/utils/states";
import { findReaderByLayerId } from "@eodash/stac/helpers";
import { ANALYSIS_GROUP } from "@/eodashSTAC/layers";
import { updateGeoZarrBands, updateLayerUrl } from "@/eodashSTAC/helpers";
import { storeToRefs } from "pinia";
import { useSTAcStore } from "@/store/stac";
import { bandsEditorInterface } from "@/utils/bands-editor";
import EodashLayoutSwitcher from "^/EodashLayoutSwitcher.vue";
import { mdiViewDashboard } from "@mdi/js";
import {
  useEodashActivity,
  enrichChildActivity,
  diffLayerConfigKeys,
} from "@/composables/useActivity";

const emitActivity = useEodashActivity();
/** @type {Map<string, Record<string, unknown>>} */
const previousLayerConfigs = new Map();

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
  if (handledLayerAction || handledFormChange) {
    event.stopPropagation();
    return;
  }
  enrichChildActivity(event, props.map === "second" ? "compare" : "primary");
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

/** @param {CustomEvent<{layer:import('ol/layer').Layer; datetime:string;}>} evt */
const handleDatetimeUpdate = async (evt) => {
  const { layer, datetime } = evt.detail;
  // a time slice inside the layer's own store, which eox-layercontrol already switched
  if (layer.get("layerDatetime")?.sliceMap) return;

  const ec = findReaderByLayerId(eodashCols, layer.get("id"));
  if (!ec) return;

  const { layers: updatedLayers, projections } = await ec.updateLayers(
    datetime,
    layer.get("id"),
    mapElement.value?.layers ?? [],
  );
  if (!updatedLayers.length) return;

  await registerProjections(projections);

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
  const context = props.map === "second" ? "compare" : "primary";
  const layerKey = `${context}:${String(layer.get("id") ?? "")}`;
  const layerConfig = layer.get("_jsonDefinition")?.properties?.layerConfig;
  const schemaProps =
    layer.get("layerConfig")?.schema?.properties ??
    layerConfig?.schema?.properties;
  const prevConfig =
    previousLayerConfigs.get(layerKey) ??
    (layerConfig?.value && typeof layerConfig.value === "object"
      ? layerConfig.value
      : undefined);
  const changedKeys = diffLayerConfigKeys(
    prevConfig,
    jsonformValue,
    schemaProps,
  );
  if (jsonformValue && typeof jsonformValue === "object") {
    previousLayerConfigs.set(
      layerKey,
      JSON.parse(JSON.stringify(jsonformValue)),
    );
  }

  findReaderByLayerId(eodashCols, layer.get("id"))?.persistLayerConfig(
    layerConfig,
    jsonformValue,
  );

  if (props.map === "second") {
    layerControlFormValueCompare.value = evt.detail.jsonformValue;
  } else {
    layerControlFormValue.value = evt.detail.jsonformValue;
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
        ...(changedKeys.length ? { changedKeys } : {}),
      },
      evt,
      context,
    );
  }
};

onBeforeUnmount(() => {
  clearTimeout(timeout);
  clearTimeout(layerConfigTimeout);
  previousLayerConfigs.clear();
});
</script>
<style scoped>
eox-layercontrol {
  overflow: auto;
}
</style>
