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

/** @returns {import("vue").Ref<Record<string, Record<string, unknown>>>} */
const layerFormValues = () => ref({});

const createLayerPanelState = () => ({
  // Before the first edit these are the URL deltas. Thereafter they are the
  // latest user deltas, used both to rebuild the map and to serialize the link.
  overrides:
    /** @type {import("vue").Ref<import("./layer-state-helpers").LayerOverrides | null>} */ (
      ref(null)
    ),
  values: layerFormValues(),
  baseline: layerFormValues(),
  baselineDatetimes: /** @type {import("vue").Ref<Record<string, string>>} */ (
    ref({})
  ),
  initializedEditors: new Set(),
  resetting: ref(false),
});

/** Visualization panel values, keyed by stable layer ID and isolated by side. */
export const layerPanelState = {
  main: createLayerPanelState(),
  compare: createLayerPanelState(),
};

/** @param {boolean} isCompare */
export function clearLayerCustomizations(isCompare) {
  const side = isCompare ? layerPanelState.compare : layerPanelState.main;
  side.overrides.value = null;
  side.values.value = {};
  side.baseline.value = {};
  side.baselineDatetimes.value = {};
  side.initializedEditors.clear();
}

/**
 * Strips any per-layer `datetime` overrides so a global timeline change
 * moves all layers to the new global date while keeping other layer overrides.
 *
 * @param {boolean} isCompare
 */
export function clearLayerDatetimeOverrides(isCompare) {
  const side = isCompare ? layerPanelState.compare : layerPanelState.main;
  const current = side.overrides.value;
  if (!current) return;
  /** @type {import("./layer-state-helpers").LayerOverrides} */
  const next = Object.create(null);
  let changed = false;
  for (const [key, entry] of Object.entries(current)) {
    if (!entry || typeof entry !== "object") continue;
    if ("datetime" in entry) {
      changed = true;
      const { datetime: _dropped, ...rest } = entry;
      if (Object.keys(rest).length > 0) {
        next[key] = rest;
      }
    } else {
      next[key] = entry;
    }
  }
  if (changed) {
    side.overrides.value = Object.keys(next).length > 0 ? next : null;
  }
}

/** @returns {import("vue").Ref<Record<string, unknown> | null>} */
const processValues = () => ref(null);

const createProcessFormState = () => ({
  restored: processValues(),
  active: processValues(),
  baseline: processValues(),
});

/** Restored URL values, live form values, and unmodified defaults per side. */
export const processFormState = {
  main: createProcessFormState(),
  compare: createProcessFormState(),
};

/**
 * Tracks the active owner selection identifier (`indicator` or `indicator::poi`) for main and compare sides
 * so switching indicators clears all previous visualization and processing customizations.
 */
const selectionOwners = { main: ref(""), compare: ref("") };

/** Record an incoming selection before building its layers or forms. */
export function setSelectionOwner(
  /** @type {boolean} */ isCompare,
  /** @type {string} */ indicator,
  /** @type {string} */ poi = "",
) {
  const owner = isCompare ? selectionOwners.compare : selectionOwners.main;
  const next = indicator ? `${indicator}::${poi}` : "";
  if (!next || (owner.value && owner.value !== next))
    clearSideCustomizations(isCompare);
  owner.value = next;
}

/**
 * Resets all layer and process customizations for the specified side ("main" or "compare").
 *
 * @param {boolean} [isCompare=false]
 */
export function clearSideCustomizations(isCompare = false) {
  const { restored, active, baseline } = isCompare
    ? processFormState.compare
    : processFormState.main;
  restored.value = null;
  active.value = null;
  baseline.value = null;

  clearLayerCustomizations(isCompare);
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
