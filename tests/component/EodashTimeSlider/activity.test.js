import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import EodashTimeSlider from "^/EodashTimeSlider/index.vue";
import { datetime } from "@/store/states";
import { eodashCollections } from "@/store/stac";
import { setDatetime } from "@/store/actions";
import { mountAsyncComponent, stubCustomElement } from "../../support/mount";

vi.mock("@eox/timecontrol", () => ({}));
vi.mock("@eox/itemfilter", () => ({}));
vi.mock("@/store/actions", () => ({
  setDatetime: vi.fn((value) => {
    datetime.value = value;
    return Promise.resolve();
  }),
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
  eodashCollections.splice(0);
  mosaic.endpoint.value = null;
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
  document.addEventListener("eodash:date-change", captureNamed);
  document.addEventListener("eodash:mosaic-range-change", captureNamed);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
  document.removeEventListener("eodash:date-change", captureNamed);
  document.removeEventListener("eodash:mosaic-range-change", captureNamed);
});

describe("EodashTimeSlider activity", () => {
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
});
