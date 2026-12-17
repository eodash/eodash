import { initProcess, updateJsonformIdentifier } from "./handling";
import { useDebounceFn } from "@vueuse/core";
import { nextTick, onMounted, watch } from "vue";
import { useOnLayersUpdate } from "@/composables";
import { getCompareLayers, getLayers } from "@/store/actions";
import { sanitizeFormValue } from "@/utils/process-state-helpers";
/**
 * Composable resposible of timing the Initialization of the process
 *
 * @async
 * @param {object} params
 * @param {import("vue").Ref<import("@eodash/stac").STACCollection | null>} params.selectedStac
 * @param {import("vue").Ref<Record<string,any> | null>} params.jsonformSchema
 * @param {Readonly<import("vue").ShallowRef<import("@eox/jsonform").EOxJSONForm | null>>} params.jsonformEl
 * @param {import("vue").Ref<any[]>} params.processResults
 * @param {import("vue").Ref<boolean>} params.isProcessed
 * @param {import("vue").Ref<boolean>} params.loading
 * @param {import("vue").Ref<boolean>} params.isPolling
 * @param {import("vue").Ref<import("@eox/map").EOxMap | null>} params.mapElement
 * @param {boolean} [params.enableCompare] Side when the map element is not yet available.
 */
export const useInitProcess = ({
  selectedStac,
  jsonformSchema,
  jsonformEl,
  isProcessed,
  processResults,
  loading,
  isPolling,
  mapElement,
  enableCompare = mapElement.value?.id === "compare",
}) => {
  const initialize = (resetForm = false) =>
    initProcess({
      enableCompare,
      selectedStac,
      jsonformSchema,
      isProcessed,
      processResults,
      loading,
      isPolling,
      mapElement: mapElement.value,
      resetForm,
    });

  onMounted(() => initialize());

  watch(
    selectedStac,
    (nextStac, prevStac) => {
      if (nextStac !== prevStac && jsonformSchema.value !== null) {
        jsonformSchema.value = null;
      }
    },
    { flush: "sync" },
  );

  useOnLayersUpdate(async (evt) => {
    const layerUpdatedKey = enableCompare
      ? "compareLayers:updated"
      : "layers:updated";
    const timeUpdatedKeys = enableCompare
      ? ["compareLayertime:updated", "compareTime:updated"]
      : ["layertime:updated", "time:updated"];

    if (timeUpdatedKeys.includes(evt)) {
      // we need to update jsonform on time change in cases
      // when the feature selection layer was time-based,
      // so that it attaches to a correct new layer
      const collection = selectedStac.value;
      const schema = jsonformSchema.value;
      const newJsonForm = await updateJsonformIdentifier({
        jsonformSchema: schema,
        newLayers: enableCompare ? getCompareLayers() : getLayers(),
        enableCompare,
        mapElement: mapElement.value,
      });

      if (
        newJsonForm &&
        selectedStac.value === collection &&
        jsonformSchema.value === schema
      ) {
        // Layer rebuilds strip drawtools' selection interactions; remount
        // the form so initSelection re-attaches them.
        const selectionStripped =
          Object.values(newJsonForm.properties ?? {}).some(
            (p) => p?.options?.drawtools?.layerId,
          ) &&
          !mapElement.value?.selectInteractions?.[
            "SelectLayerClickInteraction"
          ];
        const willRemount =
          selectionStripped ||
          JSON.stringify(newJsonForm) !== JSON.stringify(jsonformSchema.value);
        const currentValue = jsonformEl.value?.value;
        if (willRemount && currentValue && typeof currentValue === "object") {
          // A time-based drawtools layer can force a new form instance. Carry
          // current values across that remount instead of restoring defaults.
          newJsonForm.default = sanitizeFormValue(currentValue);
        }
        if (selectionStripped) {
          jsonformSchema.value = null;
          await nextTick();
          if (selectedStac.value !== collection || jsonformSchema.value) return;
        }
        jsonformSchema.value = newJsonForm;
      }
    }

    if (evt !== layerUpdatedKey) {
      return;
    }
    await initialize();
  });

  return () => initialize(true);
};

/**
 * Auto execute the process when the jsonform has the execute option
 *
 * @param {import("vue").Ref<boolean>} autoExec
 * @param {import("vue").Ref<import("@eox/jsonform").EOxJSONForm | null>} jsonformEl
 * @param {import("vue").Ref<Record<string,any> | null>} jsonformSchema
 * @param {(event?: Event) => Promise<unknown>} startProcess
 * @param {object} [hydration] Selection and restored state when used with URL hydration.
 * @param {import("vue").Ref<Record<string, unknown> | null>} hydration.restored
 * @param {import("vue").Ref<import("@eox/map").EOxMap | null>} hydration.mapElement
 * @param {import("vue").Ref<import("@eodash/stac").STACCollection | null>} hydration.selectedStac
 **/
export function useAutoExec(
  autoExec,
  jsonformEl,
  jsonformSchema,
  startProcess,
  hydration,
) {
  watch(jsonformSchema, (schema) => {
    autoExec.value = schema?.options?.["execute"] || false;
  });

  watch(
    [
      autoExec,
      jsonformEl,
      () => hydration?.mapElement.value,
      () => hydration?.selectedStac.value,
    ],
    async ([exec, el, , collection], [wasExec, previousEl], onCleanup) => {
      if (!exec || !el) return;

      const controller = new AbortController();
      const { signal } = controller;
      const isCurrent = () =>
        !signal.aborted &&
        autoExec.value &&
        el === jsonformEl.value &&
        collection === hydration?.selectedStac.value;
      let executedOnRestore = false;
      const run = useDebounceFn(
        async (/** @type {Event | undefined} */ event) => {
          if (isCurrent()) {
            const ran = await (event ? startProcess(event) : startProcess());
            if (wasRestored && !event && ran) {
              executedOnRestore = true;
            }
            return ran;
          }
        },
        200,
      );

      const wasRestored =
        Object.keys(hydration?.restored.value ?? {}).length > 0;
      onCleanup(() => controller.abort());

      el.addEventListener(
        "change",
        (event) => {
          if (!isCurrent() || event.composedPath()[0] !== el) return;
          const isUser =
            /** @type {Event & { isUser?: boolean }} */ (event).isUser === true;
          // JSONForm includes drawtools edits in its user provenance and excludes hydration.
          if (!wasRestored || isUser || !executedOnRestore) {
            run(isUser ? event : undefined);
          }
        },
        { signal },
      );

      if (!wasExec || el !== previousEl) {
        if (!el.editor?.ready) await nextTick();
        if (isCurrent() && el.editor?.ready) run(undefined);
      }
    },
    { immediate: true },
  );
}
