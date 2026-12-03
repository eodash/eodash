import { reactive, ref, shallowRef } from "vue";

/**
 * Base layers shown when a collection brings none of its own.
 * Set from `EodashMap`'s `baseLayers` prop, which no store action can reach.
 *
 * @type {import("vue").ShallowRef<import("@eox/map").EoxLayer[]>}
 */
export const defaultBaseLayers = shallowRef([]);

/**
 * Whether the opening view came from the link rather than from a collection,
 * so that a shared position is not overridden by a zoom to the collection.
 */
export const hasRestoredView = ref(false);

/**
 * Whether a newly rendered collection moves the map to its extent.
 * Set from `EodashMap`'s `zoomToExtent` prop, which no store action can reach.
 */
export const shouldZoomToExtent = ref(false);

/**
 * Which item-level time properties the data layers carry. Turning both off also skips
 * fetching the collection's dates.
 * @type {import("@/types").LayerTimeProperties}
 */
export const layerTimeProperties = reactive({
  layerDatetime: true,
  timeControlValues: true,
});

/** whether it's the first load of the app, used to track if there are params in the url */
export const isFirstLoad = ref(false);

/**
 * Whether the initial auto-open check for the indicator selection modal has already run.
 */
export const hasAutoOpened = ref(false);

/**
 * Restored LayerControl state overrides from URL query parameters.
 * Keys are shortened layer IDs; values contain changed properties: { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }.
 * @type {import("vue").Ref<Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }> | null>}
 */
export const restoredLayersState = ref(null);

/**
 * Restored LayerControl state overrides for the compare map from URL query parameters.
 * @type {import("vue").Ref<Record<string, { visible?: boolean; opacity?: number; datetime?: string; config?: Record<string, any> }> | null>}
 */
export const restoredCompareLayersState = ref(null);

/**
 * Restored process jsonform values from URL query parameters.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const restoredProcessState = ref(null);

/**
 * Restored process jsonform values for compare panel from URL query parameters.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const restoredCompareProcessState = ref(null);

/**
 * Baseline layerConfig default form values captured on initial mount, keyed by layer ID.
 * @type {import("vue").Ref<Record<string, Record<string, any>>>}
 */
export const baselineLayerConfigDefaults = ref({});

/**
 * Baseline layerConfig default form values for compare map, keyed by layer ID.
 * @type {import("vue").Ref<Record<string, Record<string, any>>>}
 */
export const baselineCompareLayerConfigDefaults = ref({});

/**
 * Current value of the layer control JSON form, keyed by layer ID.
 * @type {import("vue").Ref<Record<string, Record<string, any>>>}
 */
export const layerControlFormValue = ref({});

/**
 * Current value of the layer control JSON form for compare map, keyed by layer ID.
 * @type {import("vue").Ref<Record<string, Record<string, any>>>}
 */
export const layerControlFormValueCompare = ref({});

/**
 * Trigger counter for layer state changes (visibility, opacity, datetime, config).
 */
export const layerStateChangeTrigger = ref(0);
export const layerStateChangeTriggerCompare = ref(0);

/**
 * Active process form values for URL synchronization.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const activeProcessFormValue = ref(null);

/**
 * Active compare process form values for URL synchronization.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const activeCompareProcessFormValue = ref(null);

/**
 * Baseline schema default values for computing form deltas.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const baselineProcessDefaults = ref(null);

/**
 * Baseline schema default values for compare process.
 * @type {import("vue").Ref<Record<string, any> | null>}
 */
export const baselineCompareProcessDefaults = ref(null);

/**
 * Tracks the active owner selection identifier (`indicator` or `indicator::poi`) for main and compare sides
 * so switching indicators clears all previous visualization and processing customizations.
 */
export const activeMainSelectionOwner = ref("");
export const activeCompareSelectionOwner = ref("");

/**
 * Resets all layer and process customizations for the specified side ("main" or "compare").
 *
 * @param {boolean} [isCompare=false]
 */
export function clearSideCustomizations(isCompare = false) {
  if (isCompare) {
    restoredCompareLayersState.value = null;
    restoredCompareProcessState.value = null;
    layerControlFormValueCompare.value = {};
    baselineCompareLayerConfigDefaults.value = {};
    activeCompareProcessFormValue.value = null;
    baselineCompareProcessDefaults.value = null;
    layerStateChangeTriggerCompare.value++;
  } else {
    restoredLayersState.value = null;
    restoredProcessState.value = null;
    layerControlFormValue.value = {};
    baselineLayerConfigDefaults.value = {};
    activeProcessFormValue.value = null;
    baselineProcessDefaults.value = null;
    layerStateChangeTrigger.value++;
  }
}

/**
 * STAC indicators color palette, defaults to Bank-Wong palette
 *  @type {string[]} */
export const collectionsPalette = reactive([
  "#009E73",
  "#0072B2",
  "#E69F00",
  "#CC79A7",
  "#56B4E9",
  "#D55E00",
]);
