import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import EodashChart from "^/EodashChart.vue";
import {
  compareIndicator,
  datetime,
  indicator,
  chartData,
  chartSpec,
  compareChartData,
  compareChartSpec,
} from "@/store/states";
import { mountComponent } from "../../support/mount";

vi.mock("@eox/chart", () => ({}));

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
  datetime.value = START;
  chartData.value = null;
  chartSpec.value = null;
  compareChartData.value = null;
  compareChartSpec.value = null;
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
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
    await expect.poll(() => activities.length).toBe(1);
    // A later click on the same Vega datum does not change the date. Its native
    // activity must remain visible rather than being suppressed indefinitely.
    dispatch(el, "click:item", detail, true);
    childActivity(el, "eox-chart", "click:item", detail);
    expect(activities).toHaveLength(2);
    expect(activities[1].element).toBe("eox-chart");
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
      await expect.poll(() => activities.length).toBe(1);
      expect(activities[0]).toMatchObject({
        element: "eo-dash",
        action: "date-change",
        payload: {
          source: "chart",
          datetime: NEXT,
          previousDatetime: START,
          context: enableCompare ? "compare" : "primary",
        },
      });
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
      expect(activities).toHaveLength(3);
    },
  );

  test.each([
    [false, "primary", "NO2"],
    [true, "compare", "SO2"],
  ])(
    "enriches chart date-change and child eox-chart activity with active indicator (enableCompare=%s)",
    async (enableCompare, expectedContext, expectedIndicator) => {
      indicator.value = "NO2";
      compareIndicator.value = "SO2";
      try {
        const spec = {
          mark: "line",
          encoding: { x: { type: "temporal", field: "date" } },
        };
        chartData.value = [{ date: NEXT }];
        chartSpec.value = spec;
        compareChartData.value = [{ date: NEXT }];
        compareChartSpec.value = spec;
        await mountComponent(EodashChart, { props: { enableCompare } });
        await expect
          .poll(() => document.querySelector("eox-chart"))
          .toBeTruthy();
        const el = element("eox-chart");
        const detail = { item: { datum: { date: NEXT } } };
        dispatch(el, "click:item", detail, true);
        childActivity(el, "eox-chart", "click:item", detail);
        await expect.poll(() => activities.length).toBe(1);
        childActivity(el, "eox-chart", "click:action", { action: "export" });
        expect(activities).toHaveLength(2);
        expect(activities[0].payload).toMatchObject({
          context: expectedContext,
          indicator: expectedIndicator,
        });
        expect(activities[1]).toEqual({
          element: "eox-chart",
          action: "click:action",
          payload: {
            action: "export",
            context: expectedContext,
            indicator: expectedIndicator,
          },
        });
      } finally {
        indicator.value = "";
        compareIndicator.value = "";
      }
    },
  );
});
