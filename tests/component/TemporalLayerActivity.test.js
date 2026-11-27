import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import TileLayer from "ol/layer/Tile";
import EodashDatePicker from "^/EodashDatePicker.vue";
import EodashTimeSlider from "^/EodashTimeSlider/index.vue";
import EodashChart from "^/EodashChart.vue";
import EodashLayerControl from "^/EodashLayerControl.vue";
import {
  datetime,
  mapEl,
  mapCompareEl,
  chartData,
  chartSpec,
  compareChartData,
  compareChartSpec,
} from "@/store/states";
import { eodashCollections, eodashCompareCollections } from "@/store/stac";
import { setDatetime } from "@/store/actions";
import { updateGeoZarrBands, updateLayerUrl } from "@/eodashSTAC/helpers";
import {
  layerControlFormValue,
  layerControlFormValueCompare,
} from "@/utils/states";
import {
  mountComponent,
  mountAsyncComponent,
  stubCustomElement,
} from "../support/mount";

vi.mock("@eox/timecontrol", () => ({}));
vi.mock("@eox/itemfilter", () => ({}));
vi.mock("@eox/chart", () => ({}));
vi.mock("@eox/layercontrol", () => ({ updateVectorLayerStyle: vi.fn() }));
vi.mock("@eox/jsonform", () => ({}));
vi.mock("color-legend-element", () => ({}));
vi.mock("@/store/actions", () => ({
  changeMapProjection: vi.fn(),
  registerProjection: vi.fn(),
  setActiveTemplate: vi.fn(),
  includesProcess: vi.fn(),
  shouldShowChartWidget: vi.fn(),
  setDatetime: vi.fn((value) => {
    datetime.value = value;
    return Promise.resolve();
  }),
  assignLayers: vi.fn(),
  getLayers: vi.fn(),
  getCompareLayers: vi.fn(),
}));
vi.mock("@/eodashSTAC/helpers", () => ({
  updateGeoZarrBands: vi.fn(),
  updateLayerUrl: vi.fn(),
}));
vi.mock("^/EodashTimeSlider/methods", () => ({
  createAnimationLayers: vi.fn(),
}));
const mosaic = vi.hoisted(() => ({
  endpoint: { value: /** @type {string | null} */ (null) },
  schedule: vi.fn(),
}));
vi.mock("@/eodashSTAC/mosaic", () => ({
  useInitMosaic: vi.fn(),
  useScheduleMosaicUpdate: () => mosaic.schedule,
  useMosaicState: () => ({ mosaicEndpoint: mosaic.endpoint }),
}));
stubCustomElement(
  "eox-timecontrol",
  class extends HTMLElement {
    dateChange() {}
    getTimeControlPicker() {
      return null;
    }
  },
);
stubCustomElement("eox-layercontrol");
stubCustomElement("eox-jsonform");

const START = "2024-01-01T00:00:00.000Z";
const NEXT = "2024-02-01T00:00:00.000Z";
/** @type {Record<string, unknown>[]} */
let activities;
/** @type {Record<string, unknown>[]} */
let named;
/** @param {Event} event */
const capture = (event) =>
  activities.push(/** @type {CustomEvent} */ (event).detail);
/** @param {Event} event */
const captureNamed = (event) =>
  named.push(/** @type {CustomEvent} */ (event).detail);
const actions = ["date-change", "mosaic-range-change", "layer-config-change"];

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

function seedDates() {
  eodashCollections.push(
    /** @type {import("@eodash/stac").Reader} */ (
      /** @type {unknown} */ ({
        stac: { id: "collection", title: "Collection" },
        getDates: async () => [new Date(START), new Date(NEXT)],
      })
    ),
  );
}

beforeEach(() => {
  activities = [];
  named = [];
  datetime.value = START;
  mapEl.value = null;
  mapCompareEl.value = null;
  chartData.value = null;
  chartSpec.value = null;
  compareChartData.value = null;
  compareChartSpec.value = null;
  eodashCollections.splice(0);
  eodashCompareCollections.splice(0);
  mosaic.endpoint.value = null;
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
  for (const action of actions)
    document.addEventListener(`eodash:${action}`, captureNamed);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
  for (const action of actions)
    document.removeEventListener(`eodash:${action}`, captureNamed);
  vi.useRealTimers();
});

describe("temporal widget activity", () => {
  test("date picker emits one plain primary activity and preserves its functional event", async () => {
    await mountComponent(EodashDatePicker);
    const el = element("eox-timecontrol");
    const functional = vi.fn();
    el.addEventListener("select", functional);
    const detail = { date: [new Date(NEXT), new Date(NEXT)] };
    dispatch(el, "select", detail, true);
    childActivity(el, "eox-timecontrol", "select:calendar", detail);
    await expect.poll(() => named.length).toBe(1);
    expect(functional.mock.calls[0][0].detail).toBe(detail);
    expect(named[0]).toEqual({
      source: "date-picker",
      datetime: NEXT,
      previousDatetime: START,
      context: "primary",
    });
    expect(activities).toHaveLength(1);
    childActivity(el, "eox-timecontrol", "update:view");
    expect(activities).toHaveLength(2);
  });

  test("date picker emits date-change on initial selection when datetime is unassigned", async () => {
    datetime.value = "";
    await mountComponent(EodashDatePicker);
    const el = element("eox-timecontrol");
    const detail = { date: [new Date(NEXT), new Date(NEXT)] };
    dispatch(el, "select", detail, true);
    await expect.poll(() => named.length).toBe(1);
    expect(named[0]).toEqual({
      source: "date-picker",
      datetime: NEXT,
      previousDatetime: null,
      context: "primary",
    });
    expect(activities).toHaveLength(1);
  });

  test.each([false, undefined])(
    "date picker store synchronization and isUser=%s selections emit no activity",
    async (isUser) => {
      await mountComponent(EodashDatePicker);
      datetime.value = NEXT;
      await Promise.resolve();
      dispatch(
        element("eox-timecontrol"),
        "select",
        { date: [new Date(START), new Date(START)] },
        isUser,
      );
      await expect.poll(() => datetime.value).toBe(START);
      expect(named).toEqual([]);
      expect(activities).toEqual([]);
    },
  );

  test("date picker oldest/newest buttons carry their source and selection", async () => {
    seedDates();
    await mountComponent(EodashDatePicker, {
      initialState: { stac: { selectedStac: { id: "collection" } } },
    });
    element("#eodash-date-newest").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await expect.poll(() => named.length).toBe(1);
    expect(named[0]).toMatchObject({ datetime: NEXT, selection: "newest" });
    element("#eodash-date-oldest").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await expect.poll(() => named.length).toBe(2);
    expect(named[1]).toMatchObject({ datetime: START, selection: "oldest" });
  });

  test("time slider reports the closest item date, not the requested range boundary", async () => {
    seedDates();
    await mountAsyncComponent(EodashTimeSlider);
    await expect
      .poll(() => document.querySelector("eox-timecontrol"))
      .toBeTruthy();
    const detail = {
      date: [START, START],
      selectedItems: { layer: [{ originalDate: NEXT, itemId: "item" }] },
    };
    dispatch(element("eox-timecontrol"), "select", detail, true);
    childActivity(
      element("eox-timecontrol"),
      "eox-timecontrol",
      "select:timeline",
      detail,
    );
    await expect.poll(() => named.length).toBe(1);
    expect(named[0]).toMatchObject({
      datetime: NEXT,
      source: "time-slider",
      itemId: "item",
      context: "primary",
    });
    expect(activities).toHaveLength(1);
    expect(setDatetime).toHaveBeenCalledWith(NEXT);
  });

  test.each([false, undefined])(
    "time slider keeps isUser=%s selections functional without activity",
    async (isUser) => {
      seedDates();
      await mountAsyncComponent(EodashTimeSlider);
      await expect
        .poll(() => document.querySelector("eox-timecontrol"))
        .toBeTruthy();
      dispatch(
        element("eox-timecontrol"),
        "select",
        {
          date: [NEXT, NEXT],
          selectedItems: { layer: [{ originalDate: NEXT }] },
        },
        isUser,
      );
      await expect.poll(() => datetime.value).toBe(NEXT);
      expect(named).toEqual([]);
      expect(activities).toEqual([]);
    },
  );

  test.each([false, undefined])(
    "mosaic keeps isUser=%s ranges functional without activity",
    async (isUser) => {
      seedDates();
      mosaic.endpoint.value = "/mosaic";
      await mountAsyncComponent(EodashTimeSlider, {
        props: { useMosaic: true },
      });
      await expect
        .poll(() => document.querySelector("eox-timecontrol"))
        .toBeTruthy();
      dispatch(
        element("eox-timecontrol"),
        "select",
        { date: [START, NEXT], selectedItems: {} },
        isUser,
      );
      expect(mosaic.schedule).toHaveBeenCalledWith(
        "/mosaic",
        [START, NEXT],
        {},
      );
      expect(named).toEqual([]);
      expect(activities).toEqual([]);
    },
  );

  test("mosaic reports committed selection ranges once, not filters or viewport changes", async () => {
    seedDates();
    mosaic.endpoint.value = "/mosaic";
    await mountAsyncComponent(EodashTimeSlider, {
      props: { useMosaic: true, filters: [{ keys: ["cloud"], type: "range" }] },
    });
    await expect
      .poll(() => document.querySelector("eox-timecontrol"))
      .toBeTruthy();
    const el = element("eox-timecontrol");
    dispatch(el, "update:view", { date: [START, NEXT] });
    expect(named).toEqual([]);
    dispatch(el, "select", { date: [START, NEXT], selectedItems: {} }, true);
    dispatch(el, "select", { date: [START, NEXT], selectedItems: {} }, true);
    dispatch(element("eox-itemfilter"), "filter", {
      filters: { cloud: [0, 10] },
    });
    expect(named).toHaveLength(1);
    expect(named[0]).toMatchObject({
      source: "time-slider",
      range: [START, NEXT],
      context: "primary",
    });
    expect(setDatetime).not.toHaveBeenCalled();
    expect(mosaic.schedule).toHaveBeenLastCalledWith("/mosaic", [START, NEXT], {
      cloud: [0, 10],
    });
    childActivity(el, "eox-itemfilter", "select");
    expect(activities.at(-1)).toMatchObject({
      element: "eox-itemfilter",
      action: "select",
    });
  });

  test("chart deduplication expires even when Vega reuses the same datum", async () => {
    chartData.value = [{ date: NEXT }];
    chartSpec.value = {
      mark: "line",
      encoding: { x: { type: "temporal", field: "date" } },
    };
    await mountComponent(EodashChart);
    await expect.poll(() => document.querySelector("eox-chart")).toBeTruthy();
    const el = element("eox-chart");
    const detail = { item: { datum: { date: NEXT } } };
    dispatch(el, "click:item", detail, true);
    childActivity(el, "eox-chart", "click:item", detail);
    await expect.poll(() => named.length).toBe(1);
    expect(activities).toHaveLength(1);
    // A later click on the same Vega datum does not change the date. Its native
    // activity must remain visible rather than being suppressed indefinitely.
    dispatch(el, "click:item", detail, true);
    childActivity(el, "eox-chart", "click:item", detail);
    expect(named).toHaveLength(1);
    expect(activities).toHaveLength(2);
  });

  test.each([false, true])(
    "chart date clicks use enableCompare=%s and retain unrelated click activity",
    async (enableCompare) => {
      const spec = {
        mark: "line",
        encoding: { x: { type: "temporal", field: "date" } },
      };
      chartData.value = [{ date: NEXT }];
      chartSpec.value = spec;
      compareChartData.value = [{ date: NEXT }];
      compareChartSpec.value = spec;
      await mountComponent(EodashChart, { props: { enableCompare } });
      await expect.poll(() => document.querySelector("eox-chart")).toBeTruthy();
      const el = element("eox-chart");
      const detail = { item: { datum: { date: NEXT } } };
      dispatch(el, "click:item", detail, true);
      childActivity(el, "eox-chart", "click:item", detail);
      await expect.poll(() => named.length).toBe(1);
      expect(named[0]).toEqual({
        source: "chart",
        datetime: NEXT,
        previousDatetime: START,
        context: enableCompare ? "compare" : "primary",
      });
      expect(activities).toHaveLength(1);
      const nonTemporal = { item: { datum: { value: 3 } } };
      dispatch(el, "click:item", nonTemporal, true);
      childActivity(el, "eox-chart", "click:item", nonTemporal);
      expect(activities).toHaveLength(2);
      childActivity(el, "eox-chart", "click:link");
      expect(activities).toHaveLength(3);
      dispatch(el, "click:item", { item: { datum: { date: START } } }, false);
      await expect.poll(() => datetime.value).toBe(START);
      dispatch(el, "click:item", { item: { datum: { date: NEXT } } });
      await expect.poll(() => datetime.value).toBe(NEXT);
      expect(named).toHaveLength(1);
      expect(activities).toHaveLength(3);
    },
  );
});

describe("layer configuration activity", () => {
  test.each(["first", "second"])(
    "config and debounced layer datetime use map=%s",
    async (map) => {
      const mapElement = document.createElement("eox-map");
      const targetMap = /** @type {import("@eox/map").EOxMap} */ (mapElement);
      if (map === "second") mapCompareEl.value = targetMap;
      else mapEl.value = targetMap;
      await mountAsyncComponent(EodashLayerControl, {
        props: { map, datetimeDebounce: 10 },
        initialState: {
          stac: {
            selectedStac: { id: "collection" },
            selectedCompareStac: { id: "compare" },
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
      expect(
        (map === "second"
          ? layerControlFormValueCompare
          : layerControlFormValue
        ).value,
      ).toEqual(config);
      expect(named[0]).toEqual({
        source: "layer-control",
        field: "config",
        layerId: "layer",
        layerTitle: "Layer",
        config,
        context: map === "second" ? "compare" : "primary",
      });
      config.color = "blue";
      expect(named[0].config).toEqual({ bands: [1, 2], color: "red" });
      await expect
        .poll(() => vi.mocked(updateLayerUrl).mock.calls.length)
        .toBe(1);
      dispatch(el, "datetime:updated", { layer, datetime: START }, true);
      dispatch(el, "datetime:updated", { layer, datetime: NEXT }, true);
      childActivity(el, "eox-layercontrol", "datetime:updated");
      await expect.poll(() => named.length).toBe(2);
      expect(named[1]).toMatchObject({
        field: "datetime",
        datetime: NEXT,
        layerId: "layer",
        context: map === "second" ? "compare" : "primary",
      });
      expect(activities).toHaveLength(2);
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
      expect(named).toHaveLength(2);
      dispatch(el, "datetime:updated", { layer, datetime: START }, false);
      await new Promise((resolve) => setTimeout(resolve, 30));
      expect(named).toHaveLength(2);
      dispatch(el, "layerConfig:change", {
        layer,
        jsonformValue: { color: "yellow" },
      });
      dispatch(el, "datetime:updated", { layer, datetime: NEXT });
      await new Promise((resolve) => setTimeout(resolve, 30));
      expect(named).toHaveLength(2);
      expect(activities).toHaveLength(5);
    },
  );
});
