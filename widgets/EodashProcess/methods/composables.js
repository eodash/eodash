import { initProcess, updateJsonformIdentifier } from "./handling";
import { useDebounceFn } from "@vueuse/core";
import { nextTick, onMounted, watch } from "vue";
import {
  diffFormValues,
  sanitizeFormValue,
} from "@/utils/process-state-helpers";
import { getDrawToolsProperties } from "./utils";
import { useOnLayersUpdate } from "@/composables";
import { getCompareLayers, getLayers } from "@/store/actions";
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
  onMounted(async () => {
    await initProcess({
      enableCompare,
      selectedStac,
      jsonformSchema,
      isProcessed,
      processResults,
      loading,
      isPolling,
      mapElement: mapElement.value,
    });
  });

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
          newJsonForm.default = JSON.parse(JSON.stringify(currentValue));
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
    await initProcess({
      enableCompare,
      selectedStac,
      jsonformSchema,
      isProcessed,
      processResults,
      loading,
      isPolling,
      mapElement: mapElement.value,
    });
  });
};

/**
 * Auto execute the process when the jsonform has the execute option
 *
 * @param {import("vue").Ref<boolean>} autoExec
 * @param {import("vue").Ref<import("@eox/jsonform").EOxJSONForm | null>} jsonformEl
 * @param {import("vue").Ref<Record<string,any> | null>} jsonformSchema
 * @param {() => Promise<unknown>} startProcess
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
    async ([exec, el, map, collection], [wasExec, previousEl], onCleanup) => {
      if (!exec || !el) return;

      const controller = new AbortController();
      const { signal } = controller;
      const schema = jsonformSchema.value;
      const isCurrent = () =>
        !signal.aborted &&
        autoExec.value &&
        el === jsonformEl.value &&
        collection === hydration?.selectedStac.value;
      const run = useDebounceFn(() => {
        if (isCurrent()) return startProcess();
      }, 200);

      const wasRestored =
        Object.keys(hydration?.restored.value ?? {}).length > 0;
      let previousValue = sanitizeFormValue(el.value ?? {});
      let editFrame = 0;
      const clearEdit = () => {
        cancelAnimationFrame(editFrame);
        editFrame = 0;
      };
      // JSONEditor reports the resulting change on the next animation frame.
      // Remember the initiating edit only through that frame. Its host `change`
      // event alone cannot distinguish form startup or spatial hydration.
      const markEdit = () => {
        clearEdit();
        editFrame = requestAnimationFrame(() => {
          editFrame = requestAnimationFrame(clearEdit);
        });
      };
      onCleanup(() => {
        controller.abort();
        clearEdit();
      });

      if (wasRestored) {
        const capture = { capture: true, signal };
        const onInput = (/** @type {Event} */ event) => {
          const target = event.composedPath()[0];
          if (
            target instanceof Element &&
            target.matches(
              "input, textarea, select, [contenteditable], tc-range-slider",
            )
          )
            markEdit();
        };
        const onClick = (/** @type {Event} */ event) => {
          const target = event.composedPath()[0];
          if (
            target instanceof Element &&
            target.closest("button:not([type=submit])")
          )
            markEdit();
        };
        el.addEventListener("input", onInput, capture);
        el.addEventListener("change", onInput, capture);
        el.addEventListener("click", onClick, capture);

        if (getDrawToolsProperties(schema).length) {
          const onMapEdit = (/** @type {Event} */ event) => {
            if (event.isTrusted) markEdit();
          };
          for (const event of ["pointerup", "dblclick", "keydown", "drop"]) {
            map?.addEventListener(event, onMapEdit, capture);
            el.addEventListener(event, onMapEdit, capture);
          }
          // The map emits this after drawtools handles an explicit selection.
          map?.addEventListener("addfeatures", markEdit, { signal });
        }
      }

      el.addEventListener(
        "change",
        (event) => {
          if (!isCurrent() || event.composedPath()[0] !== el) return;
          if (!wasRestored) {
            run();
            return;
          }
          const nextValue = sanitizeFormValue(el.value ?? {});
          const changed =
            Object.keys(diffFormValues(nextValue, previousValue)).length ||
            Object.keys(diffFormValues(previousValue, nextValue)).length;
          previousValue = nextValue;
          if (changed && editFrame) {
            clearEdit();
            run();
          }
        },
        { signal },
      );

      if (!wasRestored && (!wasExec || el !== previousEl)) {
        if (!el.editor?.ready) await nextTick();
        if (isCurrent() && el.editor?.ready) run();
      }
    },
    { immediate: true },
  );
}
