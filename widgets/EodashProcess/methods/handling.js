import { nextTick } from "vue";
import log from "loglevel";
import {
  applyProcessLayersToMap,
  extractGeometries,
  getBboxProperty,
  getDrawToolsProperties,
} from "./utils";
import { PROCESS_GROUP, assignGroupLayers } from "@/eodashSTAC/layers";
import {
  compareIndicator,
  comparePoi,
  indicator,
  poi,
  chartData,
  chartSpec,
  compareChartData,
  compareChartSpec,
  datetime,
} from "@/store/states";
import { processCharts, processLayers, processSTAC } from "./outputs";
import { handleLayersCustomEndpoints } from "./custom-endpoints/layers";
import { handleChartCustomEndpoints } from "./custom-endpoints/chart";
import { useSTAcStore } from "@/store/stac";
import { LAYER_ID_SEPARATOR, toAbsolute } from "@eodash/stac/helpers";
import axios from "@/plugins/axios";
import { useGetSubCodeId } from "@/composables";
import { getLayers, getCompareLayers, setDatetime } from "@/store/actions";
import { prefillProcessDates } from "./date-defaults";
import { processFormState } from "@/utils/states";
import { extractSchemaDefaults } from "@/utils/schema-helpers";
import { applyFormOverrides, deepMergeFormObjects } from "./form-overrides";

/** @type {WeakMap<object, symbol>} */
const initializationRequests = new WeakMap();
/** @type {WeakMap<object, import("@eodash/stac").STACCollection | null>} */
const initializedCollections = new WeakMap();

/**
 * Fetch and set the jsonform schema to initialize the process
 *
 * @async
 * @param {object} params
 * @param {import("vue").Ref<import("@eodash/stac").STACCollection | null>} params.selectedStac
 * @param {import("vue").Ref<Record<string,any> | null>} params.jsonformSchema
 * @param {import("vue").Ref<any[]>} params.processResults
 * @param {import("vue").Ref<boolean>} params.isProcessed
 * @param {import("vue").Ref<boolean>} params.loading
 * @param {import("vue").Ref<boolean>} params.isPolling
 * @param {import("@eox/map").EOxMap | null} params.mapElement
 * @param {boolean} params.enableCompare
 * @param {boolean} [params.resetForm] Recreate only the form from its unmodified schema.
 */
export async function initProcess({
  selectedStac,
  jsonformSchema,
  isProcessed,
  processResults,
  loading,
  isPolling,
  enableCompare,
  mapElement,
  resetForm = false,
}) {
  const targetStac = selectedStac.value;
  const request = Symbol();
  initializationRequests.set(jsonformSchema, request);
  const selectedIndicator = enableCompare ? compareIndicator : indicator;
  const selectedPoi = enableCompare ? comparePoi : poi;
  const targetIndicator = selectedIndicator.value;
  const targetPoi = selectedPoi.value;
  const isCurrent = () =>
    initializationRequests.get(jsonformSchema) === request &&
    selectedStac.value === targetStac &&
    selectedIndicator.value === targetIndicator &&
    selectedPoi.value === targetPoi;
  const isPoiAlive = !!targetPoi;
  const updatedJsonform = await resolveProcessFormSchema({
    targetStac,
    targetIndicator,
    isPoiAlive,
    isCurrent,
  });
  if (!isCurrent()) return;

  if (!updatedJsonform && isPoiAlive) {
    jsonformSchema.value = null;
    return;
  }

  if (!updatedJsonform) {
    resetProcess({
      loading,
      isProcessed,
      jsonformSchema,
      isPolling,
      processResults,
      enableCompare,
    });
    return;
  }

  const newJsonForm = await updateJsonformIdentifier({
    jsonformSchema: updatedJsonform,
    newLayers: enableCompare ? getCompareLayers() : getLayers(),
    enableCompare,
    mapElement,
  });
  if (!newJsonForm || !isCurrent()) return;

  const nextSchema = prefillProcessDates(
    newJsonForm,
    targetStac,
    datetime.value,
  );
  const { baseline, active, restored } = enableCompare
    ? processFormState.compare
    : processFormState.main;
  const isSameCollection =
    initializedCollections.get(jsonformSchema) === targetStac;

  if (resetForm) {
    // The mounted editor's schema may already contain URL defaults (and an
    // altered oneOf branch). Applying values to it cannot restore clean defaults.
    restored.value = null;
    active.value = null;
    baseline.value = extractSchemaDefaults(nextSchema);
    resetProcess({
      loading,
      isProcessed,
      jsonformSchema,
      isPolling,
      processResults,
      enableCompare,
    });
    if (mapElement?.layers?.some((l) => l.properties?.id === PROCESS_GROUP)) {
      await assignGroupLayers(
        mapElement,
        PROCESS_GROUP,
        [],
        mapElement.id === "compare"
          ? "compareProcess:updated"
          : "process:updated",
      );
    }
    await nextTick();
    if (isCurrent()) {
      jsonformSchema.value = nextSchema;
      initializedCollections.set(jsonformSchema, targetStac);
    }
    return;
  }

  if (!isSameCollection || !baseline.value) {
    baseline.value = extractSchemaDefaults(nextSchema);
  }

  // Prefer edits on a rebuild of this collection; otherwise use the URL seed.
  const schemaWithOverrides = JSON.parse(JSON.stringify(nextSchema));
  const overrides =
    isSameCollection && active.value && Object.keys(active.value).length
      ? active.value
      : restored.value;
  const applied = applyFormOverrides(schemaWithOverrides, overrides);
  if (!isSameCollection && restored.value) {
    const hasOverrides = Object.keys(applied).length > 0;
    restored.value = hasOverrides ? applied : null;
    active.value = hasOverrides
      ? deepMergeFormObjects(baseline.value, applied)
      : { ...baseline.value };
  }

  const selectionStripped = getDrawToolsProperties(schemaWithOverrides).some(
    (property) => {
      const definition =
        /** @type {{ options?: { drawtools?: { layerId?: string } } } | boolean | undefined} */ (
          schemaWithOverrides.properties?.[property]
        );
      const layerId =
        typeof definition === "object"
          ? definition.options?.drawtools?.layerId
          : undefined;
      return (
        layerId &&
        mapElement?.selectInteractions?.["SelectLayerClickInteraction"]
          ?.selectLayer !== mapElement?.getLayerById(layerId)
      );
    },
  );
  // A redundant render notification must not clear an active process or its input.
  if (
    isSameCollection &&
    JSON.stringify(jsonformSchema.value) ===
      JSON.stringify(schemaWithOverrides) &&
    !selectionStripped
  )
    return;

  const needsRemount = !!jsonformSchema.value && selectionStripped;
  resetProcess({
    loading,
    isProcessed,
    jsonformSchema,
    isPolling,
    processResults,
    enableCompare,
  });
  if (needsRemount) await nextTick();
  if (!isCurrent()) return;
  jsonformSchema.value = schemaWithOverrides;
  initializedCollections.set(jsonformSchema, targetStac);
}

/**
 * Fetches `targetStac`'s own `eodash:jsonform`, or inherits a non-picker (`geodb-collection`)
 * `eodash:jsonform` from its parent indicator when `targetStac` is an active POI.
 *
 * @param {object} params
 * @param {import("@eodash/stac").STACCollection | null | undefined} params.targetStac
 * @param {string} params.targetIndicator
 * @param {boolean} params.isPoiAlive
 * @param {() => boolean} params.isCurrent
 * @returns {Promise<Record<string, any> | null>}
 */
async function resolveProcessFormSchema({
  targetStac,
  targetIndicator,
  isPoiAlive,
  isCurrent,
}) {
  const ownFormUrl = targetStac?.["eodash:jsonform"];
  if (ownFormUrl) {
    return axios.get(ownFormUrl).then((resp) => resp.data);
  }
  if (!targetStac || !isPoiAlive || !targetIndicator) {
    return null;
  }

  const store = useSTAcStore();
  const parentEntry = store.stac?.find(
    (link) => useGetSubCodeId(link) === targetIndicator,
  );
  if (!parentEntry || !store.stacEndpoint) {
    return null;
  }

  let parent = /** @type {import("@eodash/stac").STACCollection | null} */ (
    null
  );
  let parentBaseUrl = store.stacEndpoint;
  if (parentEntry.href) {
    // Resolve the same URL as POI selection so the shared Axios cache can
    // reuse the parent metadata without selecting it on either map.
    parentBaseUrl = toAbsolute(parentEntry.href, store.stacEndpoint);
    parent = await axios
      .get(parentBaseUrl)
      .then((resp) => resp.data)
      .catch(() => null);
  } else if (store.isApi && parentEntry.id) {
    const entryAsCollection =
      /** @type {import("@eodash/stac").STACCollection} */ (
        /** @type {unknown} */ (parentEntry)
      );
    parentBaseUrl = `${store.stacEndpoint.replace(/\/$/, "")}/collections/${parentEntry.id}`;
    parent = entryAsCollection["eodash:jsonform"]
      ? entryAsCollection
      : await axios
          .get(parentBaseUrl)
          .then((resp) => resp.data)
          .catch(() => null);
  }
  if (!isCurrent()) return null;

  const parentFormUrl = parent?.["eodash:jsonform"];
  if (!parentFormUrl) return null;

  const candidateForm = await axios
    .get(toAbsolute(parentFormUrl, parentBaseUrl))
    .then((resp) => resp.data)
    .catch(() => null);
  // Do not inherit a parent indicator's POI-picker (`geodb-collection`) form onto a selected POI.
  const isParentPoiPicker =
    candidateForm &&
    getDrawToolsProperties(candidateForm).some(
      (prop) =>
        candidateForm.properties?.[prop]?.options?.drawtools?.layerId ===
        "geodb-collection",
    );
  return isParentPoiPicker ? null : candidateForm;
}

/**
 * Recursively search grouped layer tree for a layer whose id starts with the given prefix
 *
 * @param {Record<string, any>[]} layers
 * @param {string} prefix
 * @returns {string | null}
 */
function findLayerIdByPrefix(layers, prefix) {
  for (const layer of layers) {
    if (layer.type === "Group" && Array.isArray(layer.layers)) {
      const found = findLayerIdByPrefix(layer.layers, prefix);
      if (found) return found;
    } else if (layer.properties?.id?.startsWith(prefix)) {
      return layer.properties.id;
    }
  }
  return null;
}

/**
 * Wait until a layer's features are loaded for the drawtools to attach correctly
 * Resolves immediately if already loaded.
 *
 * @param {import("@eox/map").AnyLayerWithSource | null | undefined} layer
 * @returns {Promise<void>}
 */
function waitForLayerRender(layer) {
  return new Promise((resolve, reject) => {
    if (!layer || layer.get("type") !== "Vector" || !("getSource" in layer))
      return resolve();
    const source = /** @type {import("ol/source/Vector").default} */ (
      layer.getSource()
    );
    if (!source || source.getFeatures().length > 0) return resolve();
    source.once("featuresloadend", () => resolve());
    source.once("featuresloaderror", () =>
      reject(new Error(`Layer ${layer.get("id")} failed to load features`)),
    );
  });
}

/**
 * Update the jsonform schema to have the correct layer id from the map.
 * Returns null if any required layerId cannot be resolved (layer not yet in map).
 * Callers should treat null as "retry when layers:updated fires".
 *
 * @param {object} params
 * @param {Record<string,any> | null} params.jsonformSchema
 * @param {Record<string, any>[] | undefined} params.newLayers
 * @param {boolean} params.enableCompare
 * @param {import("@eox/map").EOxMap | null | undefined} params.mapElement
 * @returns {Promise<Record<string,any> | null>} updated schema, or null if a layerId could not be resolved
 */
export async function updateJsonformIdentifier({
  jsonformSchema,
  newLayers,
  enableCompare,
  mapElement,
}) {
  if (!jsonformSchema || !newLayers) return null;

  const form = JSON.parse(JSON.stringify(jsonformSchema));
  const drawToolsProperties = getDrawToolsProperties(form);

  /** @type {Promise<void>[]} */
  const renderPromises = [];

  for (const drawToolsProperty of drawToolsProperties) {
    if (!drawToolsProperty) continue;

    const drawtoolsOptions =
      form?.properties[drawToolsProperty]?.options?.drawtools;
    if (!drawtoolsOptions) continue;

    if (drawtoolsOptions.for && enableCompare) {
      drawtoolsOptions.for = "eox-map#compare";
    }

    if (drawtoolsOptions.layerId) {
      let layer = mapElement?.getLayerById(drawtoolsOptions.layerId);
      if (!layer) {
        const prefix = drawtoolsOptions.layerId.split(LAYER_ID_SEPARATOR)[0];
        const resolvedId = findLayerIdByPrefix(newLayers, prefix);
        if (!resolvedId) {
          console.warn(
            `Could not find matching layer for processing form with id: ${prefix}`,
          );
          return null;
        }
        drawtoolsOptions.layerId = resolvedId;
        layer = mapElement?.getLayerById(resolvedId);
      }
      renderPromises.push(waitForLayerRender(layer));
    }
  }

  await Promise.all(renderPromises).catch((err) => {
    console.warn("[eodash] layer load failed before jsonform attach:", err);
  });

  return form;
}

/**
 *
 * @param {object} params
 * @param {import("vue").Ref<boolean>} params.loading
 * @param {import("vue").Ref<import("@eodash/stac").STACCollection | null>} params.selectedStac
 * @param {import("vue").Ref<import("@eox/jsonform").EOxJSONForm | null>} params.jsonformEl
 * @param {import("vue").Ref<Record<string,any>|null>} params.jsonformSchema
 * @param {import("vue").Ref<boolean>} params.isPolling
 * @param {import("vue").Ref<any[]>} params.processResults
 * @param {import("@eox/map").EOxMap | null} params.mapElement
 * @param {import("vue").Ref<import("../types").AsyncJob[]>} params.jobs
 */
export async function handleProcesses({
  loading,
  selectedStac,
  jsonformEl,
  jsonformSchema,
  isPolling,
  processResults,
  mapElement,
  jobs,
}) {
  if (!jsonformEl.value || !jsonformSchema.value || !selectedStac.value) {
    return;
  }
  const enableCompare = mapElement?.id === "compare";

  log.debug("Processing...");
  loading.value = true;
  try {
    const serviceLinks = selectedStac.value?.links?.filter(
      (l) => l.rel === "service",
    );

    const bboxProperty = getBboxProperty(jsonformSchema.value);
    // Preserve raw form value before extractGeometries mutates it.
    // Needed so POST multiQuery can iterate original GeoJSON Feature objects.
    // Uses JSON round-trip instead of structuredClone to handle OL Feature
    // objects from drawtools (which contain non-cloneable methods).
    const rawJsonformValue = JSON.parse(
      JSON.stringify(
        /** @type {Record<string, any>} */ (jsonformEl.value?.value ?? {}),
      ),
    );
    const jsonformValue = /** @type {Record<string,any>} */ (
      jsonformEl.value?.value
    );

    extractGeometries(jsonformValue, jsonformSchema.value);

    const origBbox = jsonformValue[bboxProperty];

    const specUrl = /** @type {string} */ (
      selectedStac.value?.["eodash:vegadefinition"]
    );
    const layerId = selectedStac.value?.id ?? "";
    const usedChartSpec = enableCompare ? compareChartSpec : chartSpec;
    const usedChartData = enableCompare ? compareChartData : chartData;
    let tempChartSpec = null;
    [tempChartSpec, usedChartData.value] = await processCharts({
      links: serviceLinks,
      jsonformValue: { ...(jsonformValue ?? {}) },
      rawJsonformValue,
      jsonformSchema: jsonformSchema.value,
      enableCompare,
      selectedStac: selectedStac.value,
      specUrl,
      isPolling,
      jobs,
      customEndpointsHandler: handleChartCustomEndpoints,
    });

    if (Object.keys(usedChartData.value ?? {}).length) {
      processResults.value.push(usedChartData.value);
    }

    //@ts-expect-error we assume that the spec data is of type InlineData
    if (Object.keys(tempChartSpec?.data?.values ?? {}).length) {
      //@ts-expect-error we assume that the spec data is of type InlineData
      processResults.value.push(tempChartSpec?.data.values);
    }
    if (tempChartSpec && !("background" in tempChartSpec)) {
      tempChartSpec["background"] = "transparent";
    }
    usedChartSpec.value = tempChartSpec;

    await processSTAC(
      serviceLinks,
      jsonformValue,
      mapElement?.id === "compare",
    );

    const newLayers = await processLayers({
      isPolling,
      links: serviceLinks,
      jsonformValue: { ...(jsonformValue ?? {}) },
      jsonformSchema: jsonformSchema.value,
      selectedStac: selectedStac.value,
      enableCompare: mapElement?.id === "compare",
      layerId,
      origBbox,
      jobs,
      customLayersHandler: handleLayersCustomEndpoints,
      projection: /** @type {{name?:string}} */ (
        selectedStac.value["eodash:mapProjection"]
      )?.["name"],
    });

    // save layers results
    if (newLayers.length) {
      for (const layer of newLayers) {
        if (layer.type === "WebGLTile" && layer.source?.type === "GeoTIFF") {
          processResults.value.push(...(layer.source.sources ?? []));
          //@ts-expect-error TODO
        } else if (layer.source && "url" in layer.source) {
          //@ts-expect-error TODO
          processResults.value.push(layer.source.url);
        }
      }
    }

    applyProcessLayersToMap(mapElement, newLayers);
    loading.value = false;
  } catch (error) {
    console.error("[eodash] Error while running process:", error);
    loading.value = false;
    throw error;
  }
}

/**
 * Reset the process state
 * @param {object} params
 * @param {import("vue").Ref<boolean>} params.loading
 * @param {import("vue").Ref<boolean>} params.isProcessed
 * @param {import("vue").Ref<boolean>} params.isPolling
 * @param {import("vue").Ref<any[]>} params.processResults
 * @param {import("vue").Ref<Record<string,any>|null>} params.jsonformSchema
 * @param {boolean} params.enableCompare
 */
export function resetProcess({
  loading,
  isProcessed,
  jsonformSchema,
  processResults,
  isPolling,
  enableCompare,
}) {
  loading.value = false;
  isProcessed.value = false;
  isPolling.value = false;
  const usedChartSpec = enableCompare ? compareChartSpec : chartSpec;
  usedChartSpec.value = null;
  processResults.value = [];
  jsonformSchema.value = null;
}

/**
 * Handles the click event on a chart to extract temporal information, update the global datetime value and render it.
 *
 * @param {object} evt - The click event object.
 * @param {object} evt.target - The target of the event, expected to have a Vega-Lite specification (`spec`).
 * @param {{
 *   encoding?: Record<string, {type?: string; field?: string;}>;
 *   ["eodash:disableClickDateToMap"]?: boolean;
 * }} evt.target.spec
 * @param {object} evt.detail - The detail of the event, containing information about the clicked item.
 * @param {import("vega").Item} evt.detail.item - The Vega item that was clicked.
 */
export const onChartClick = async (evt) => {
  const chartSpec = evt.target?.spec;
  if (
    !chartSpec ||
    chartSpec["eodash:disableClickDateToMap"] ||
    !evt.detail?.item?.datum
  ) {
    return;
  }
  const encoding = chartSpec?.encoding ?? {};
  const encodingKey = Object.keys(encoding).find(
    (key) => encoding[key]?.type === "temporal",
  );
  const temporalKey = encodingKey ? encoding[encodingKey]?.field : null;

  if (!temporalKey) {
    return;
  }

  let selected = "";
  try {
    const vegaItem = evt.detail?.item;
    const targetDatum = vegaItem?.datum?.datum ?? vegaItem?.datum;
    const rawDateValue = targetDatum?.[temporalKey];

    if (!rawDateValue) {
      return;
    }

    const temporalValue = new Date(rawDateValue);

    if (isNaN(temporalValue.getTime())) {
      console.warn("[eodash] Invalid temporal value received:", rawDateValue);
      return;
    }

    selected = temporalValue.toISOString();
  } catch (error) {
    console.warn(
      "[eodash] Error while setting datetime from eox-chart:",
      error,
    );
    return;
  }

  await setDatetime(selected);
};

/**
 * Loads the main indicator of a Point of Interest (POI)
 */
export const loadPOiIndicator = () => {
  if (!indicator.value) {
    indicator.value =
      new URLSearchParams(window.location.search).get("indicator") ?? "";
  }
  const stacStore = useSTAcStore();
  const link = stacStore.stac?.find(
    (link) => useGetSubCodeId(link) === indicator.value,
  );
  stacStore.loadSelectedSTAC(link?.href);
  if (comparePoi.value) {
    if (compareIndicator.value) {
      const comparelink = stacStore.stac?.find(
        (link) => useGetSubCodeId(link) === compareIndicator.value,
      );
      stacStore.loadSelectedCompareSTAC(comparelink?.href).catch((err) => {
        console.error("[eodash] Error loading compare STAC:", err);
      });
    } else {
      stacStore.resetSelectedCompareSTAC();
    }
  }
};
