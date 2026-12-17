import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import TileLayer from "ol/layer/Tile";
import EodashLayerControl from "^/EodashLayerControl.vue";
import { mapEl, mapCompareEl } from "@/store/states";
import { updateGeoZarrBands, updateLayerUrl } from "@/eodashSTAC/helpers";
import { layerPanelState } from "@/utils/states";
import { mountAsyncComponent, stubCustomElement } from "../../support/mount";

vi.mock("@eox/layercontrol", () => ({ updateVectorLayerStyle: vi.fn() }));
vi.mock("@eox/jsonform", () => ({}));
vi.mock("color-legend-element", () => ({}));
vi.mock("@/eodashSTAC/helpers", () => ({
  updateGeoZarrBands: vi.fn(),
  updateLayerUrl: vi.fn(),
}));

stubCustomElement("eox-layercontrol");
stubCustomElement("eox-jsonform");

const START = "2024-01-01T00:00:00.000Z";
const NEXT = "2024-02-01T00:00:00.000Z";
/** @type {Record<string, any>[]} */
let activities;
/** @param {Event} event */
const capture = (event) =>
  activities.push(/** @type {CustomEvent} */ (event).detail);

/** @param {string} selector */
function element(selector) {
  const el = document.querySelector(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
/** @param {Element} el @param {string} type @param {object} detail @param {boolean} [isUser] */
function dispatch(el, type, detail, isUser) {
  const event = new CustomEvent(type, { detail });
  if (isUser !== undefined)
    Object.defineProperty(event, "isUser", { value: isUser });
  el.dispatchEvent(event);
  return event;
}
/** @param {Element} el @param {string} source @param {string} action @param {object} [payload] */
const childActivity = (el, source, action, payload = {}) =>
  el.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail: { element: source, action, payload },
      bubbles: true,
      composed: true,
    }),
  );

beforeEach(() => {
  activities = [];
  mapEl.value = null;
  mapCompareEl.value = null;
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
});

describe("EodashLayerControl activity", () => {
  test.each(["first", "second"])(
    "config and debounced layer datetime use map=%s",
    async (map) => {
      const mapElement = document.createElement("eox-map");
      const targetMap = /** @type {import("@eox/map").EOxMap} */ (mapElement);
      targetMap.layers = [];
      if (map === "second") mapCompareEl.value = targetMap;
      else mapEl.value = targetMap;
      await mountAsyncComponent(EodashLayerControl, {
        props: { map, datetimeDebounce: 10 },
        initialState: {
          stac: {
            selectedStac: { id: "collection", links: [] },
            selectedCompareStac: { id: "compare", links: [] },
          },
        },
      });
      const el = element("eox-layercontrol");
      const layer = new TileLayer({
        properties: {
          id: "layer",
          title: "Layer",
          layerDatetime: { sliceMap: {} },
        },
      });
      const config = { bands: [1, 2], color: "red" };
      const detail = { layer, jsonformValue: config };
      dispatch(el, "layerConfig:change", detail, true);
      childActivity(el, "eox-layercontrol", "layerConfig:change", detail);
      expect(updateGeoZarrBands).toHaveBeenCalledWith(layer, config, targetMap);
      const panel = layerPanelState[map === "second" ? "compare" : "main"];
      expect(panel.values.value).toEqual({ layer: config });
      expect(activities[0]).toMatchObject({
        element: "eo-dash",
        action: "layer-config-change",
        payload: {
          source: "layer-control",
          field: "config",
          layerId: "layer",
          layerTitle: "Layer",
          config,
          context: map === "second" ? "compare" : "primary",
        },
      });
      await expect
        .poll(() => vi.mocked(updateLayerUrl).mock.calls.length)
        .toBe(1);
      dispatch(el, "datetime:updated", { layer, datetime: START }, true);
      dispatch(el, "datetime:updated", { layer, datetime: NEXT }, true);
      childActivity(el, "eox-layercontrol", "datetime:updated");
      await expect.poll(() => activities.length).toBe(2);
      expect(activities[1]).toMatchObject({
        element: "eo-dash",
        action: "layer-config-change",
        payload: {
          field: "datetime",
          datetime: NEXT,
          layerId: "layer",
          context: map === "second" ? "compare" : "primary",
        },
      });
      childActivity(el, "eox-layercontrol", "layerchange");
      expect(activities).toHaveLength(3);
      childActivity(el, "eox-layercontrol", "change");
      expect(activities).toHaveLength(4);
      const nestedConfig = document.createElement(
        "eox-layercontrol-layer-config",
      );
      const form = document.createElement("eox-jsonform");
      nestedConfig.append(form);
      el.append(nestedConfig);
      childActivity(form, "eox-jsonform", "change");
      expect(activities).toHaveLength(4);
      childActivity(form, "eox-jsonform", "validation:error");
      expect(activities).toHaveLength(5);
      dispatch(
        el,
        "layerConfig:change",
        { layer, jsonformValue: { color: "green" } },
        false,
      );
      expect(activities).toHaveLength(5);
      dispatch(el, "datetime:updated", { layer, datetime: START }, false);
      await new Promise((resolve) => setTimeout(resolve, 30));
      expect(activities).toHaveLength(5);
      dispatch(el, "layerConfig:change", {
        layer,
        jsonformValue: { color: "yellow" },
      });
      dispatch(el, "datetime:updated", { layer, datetime: NEXT });
      await new Promise((resolve) => setTimeout(resolve, 30));
      expect(activities).toHaveLength(5);
    },
  );

  test.each(["first", "second"])(
    "reports layer-config-change with field=reset when clicking Reset layers button (map=%s)",
    async (map) => {
      const mapElement = document.createElement("eox-map");
      const targetMap = /** @type {import("@eox/map").EOxMap} */ (mapElement);
      targetMap.layers = [];
      if (map === "second") mapCompareEl.value = targetMap;
      else mapEl.value = targetMap;
      const panel = layerPanelState[map === "second" ? "compare" : "main"];
      panel.overrides.value = { layer: { opacity: 0.5 } };
      try {
        await mountAsyncComponent(EodashLayerControl, {
          props: { map, datetimeDebounce: 10 },
          initialState: {
            stac: {
              selectedStac: { id: "collection", links: [] },
              selectedCompareStac: { id: "compare", links: [] },
            },
          },
        });
        await expect
          .poll(() =>
            document.querySelector('[aria-label="Reset layers to default"]'),
          )
          .toBeTruthy();
        /** @type {HTMLElement} */ (
          document.querySelector('[aria-label="Reset layers to default"]')
        ).click();
        await expect.poll(() => activities.length).toBe(1);
        expect(activities[0]).toMatchObject({
          element: "eo-dash",
          action: "layer-config-change",
          payload: {
            source: "layer-control",
            field: "reset",
            context: map === "second" ? "compare" : "primary",
          },
        });
      } finally {
        panel.overrides.value = null;
      }
    },
  );
});
