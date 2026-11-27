import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import EodashChart from "^/EodashChart.vue";
import {
  datetime,
  chartData,
  chartSpec,
  compareChartData,
  compareChartSpec,
} from "@/store/states";
import { mountComponent } from "../../support/mount";

vi.mock("@eox/chart", () => ({}));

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

beforeEach(() => {
  activities = [];
  named = [];
  datetime.value = START;
  chartData.value = null;
  chartSpec.value = null;
  compareChartData.value = null;
  compareChartSpec.value = null;
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
  document.addEventListener("eodash:date-change", captureNamed);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
  document.removeEventListener("eodash:date-change", captureNamed);
});

describe("EodashChart activity", () => {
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
