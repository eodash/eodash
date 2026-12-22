import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { defineComponent, h } from "vue";
import "@eox/layout";
import EodashChart from "^/EodashChart.vue";
import {
  areChartsSeparateLayout,
  chartData,
  chartSpec,
  compareChartData,
  compareChartSpec,
} from "@/store/states";
import { mountComponent } from "../../support/mount";
import sithickChartDef from "../../support/assets/sithick_chartdef.json";
import sithickResult from "../../support/assets/sithick_result.json";

/**
 * Build the sithick Vega-Lite spec with inline API response data matching
 * `processCharts()` output for single-JSON process responses.
 * @returns {import("vega-embed").VisualizationSpec}
 */
function buildSithickSpec() {
  const clone = JSON.parse(JSON.stringify(sithickChartDef));
  clone.data.values = [sithickResult];
  return clone;
}

/**
 * Wait for `count` animation frames so ResizeObserver and Vega async runs settle.
 * @param {number} count
 * @returns {Promise<void>}
 */
function waitFrames(count) {
  return new Promise((resolve) => {
    /** @param {number} remaining */
    const step = (remaining) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(remaining - 1));
    };
    step(count);
  });
}

/** @returns {(HTMLElement & { shadowRoot: ShadowRoot | null }) | null} */
const getEoxChart = () =>
  /** @type {(HTMLElement & { shadowRoot: ShadowRoot | null }) | null} */ (
    document.querySelector("eox-chart")
  );

/** @returns {HTMLCanvasElement | null} */
const getVegaCanvas = () =>
  getEoxChart()?.shadowRoot?.querySelector("canvas") ?? null;

/**
 * Host layout replicating DashboardLayout.vue + EodashProcess / fullscreen `.bg-surface`
 * containers around a real `<EodashChart />` and `<eox-chart />`.
 */
const ChartPanelHarness = defineComponent({
  name: "ChartPanelHarness",
  props: {
    mode: {
      /** @type {import("vue").PropType<"fullscreen" | "process">} */
      type: String,
      required: true,
    },
    viewportWidth: {
      type: String,
      default: "1200px",
    },
    viewportHeight: {
      type: String,
      default: "702px",
    },
  },
  setup(props) {
    return () =>
      h(
        "div",
        {
          id: "sizing-harness-vp",
          style: {
            width: props.viewportWidth,
            height: props.viewportHeight,
            overflow: "hidden",
          },
        },
        [
          h(
            "style",
            `
            .harness-layout .panel { position: relative; overflow: auto; }
            .harness-layout .bg-surface { max-height: 100%; overflow: auto; scrollbar-width: thin; }
            .harness-layout .bg-surface:has(.eodash-process-container) { height: calc(100% - 30px); overflow: hidden; }
            .harness-layout .eodash-process-container { height: 100%; display: flex; flex-direction: column; overflow: hidden; }
            .harness-layout .eodash-process-body { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
            .harness-layout .eodash-process-content { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; scrollbar-gutter: stable; display: flex; flex-direction: column; }
            .harness-layout .eodash-process-content > .eodash-chart-wrapper:not(.fit-x-layout):not(.intrinsic-height-layout) { height: auto; flex: 1 1 0; min-height: 180px; }
            .harness-layout .eodash-process-content > .eodash-chart-wrapper.fit-x-layout,
            .harness-layout .eodash-process-content > .eodash-chart-wrapper.intrinsic-height-layout { height: auto !important; flex: none; }
            `,
          ),
          h(
            "eox-layout",
            {
              class: "harness-layout",
              gap: "16",
              style: {
                padding: "16px",
                overflow: "hidden",
                height: "100%",
                width: "100%",
              },
            },
            [
              props.mode === "fullscreen"
                ? h(
                    "eox-layout-item",
                    {
                      id: "harness-fs-panel",
                      class: "panel",
                      x: "0",
                      y: "0",
                      w: "12",
                      h: "8",
                    },
                    [
                      h(
                        "div",
                        {
                          class: "bg-surface",
                        },
                        [h(EodashChart)],
                      ),
                    ],
                  )
                : h(
                    "eox-layout-item",
                    {
                      id: "harness-proc-panel",
                      class: "panel",
                      x: "9",
                      y: "6",
                      w: "3",
                      h: "6",
                    },
                    [
                      h(
                        "div",
                        {
                          class: "bg-surface",
                        },
                        [
                          h(
                            "div",
                            {
                              class: "eodash-process-container",
                            },
                            [
                              h(
                                "div",
                                {
                                  class: "eodash-process-body",
                                },
                                [
                                  h(
                                    "div",
                                    {
                                      class: "eodash-process-content",
                                    },
                                    [
                                      h(
                                        "div",
                                        {
                                          style: {
                                            height: "72px",
                                            flexShrink: "0",
                                          },
                                        },
                                        "Form Controls",
                                      ),
                                      h(EodashChart),
                                    ],
                                  ),
                                  h(
                                    "div",
                                    {
                                      class: "eodash-process-actions",
                                      style: {
                                        height: "36px",
                                        flexShrink: "0",
                                      },
                                    },
                                    "Actions",
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
            ],
          ),
        ],
      );
  },
});

describe("EodashChart panel sizing stability (Issue #538)", () => {
  /** @type {number} */
  let windowResizeEvents = 0;
  const countResize = () => {
    windowResizeEvents += 1;
  };

  beforeEach(() => {
    chartData.value = null;
    compareChartData.value = null;
    chartSpec.value = null;
    compareChartSpec.value = null;
    areChartsSeparateLayout.value = false;
    windowResizeEvents = 0;
    window.addEventListener("resize", countResize);
  });

  afterEach(() => {
    window.removeEventListener("resize", countResize);
  });

  test("renders sithick chart in fullscreen panel without overflow or resize oscillation across fractional sizes", async () => {
    areChartsSeparateLayout.value = true;
    chartData.value = {};
    chartSpec.value = buildSithickSpec();

    await mountComponent(ChartPanelHarness, {
      props: {
        mode: "fullscreen",
        viewportWidth: "1200.6px",
        viewportHeight: "701.4px",
      },
    });

    await expect.poll(() => getVegaCanvas()?.height ?? 0).toBeGreaterThan(0);

    const bgSurface = /** @type {HTMLElement} */ (
      document.querySelector("#harness-fs-panel .bg-surface")
    );
    const chartFrame = /** @type {HTMLElement} */ (
      document.querySelector(".chart-frame")
    );
    const vp = /** @type {HTMLElement} */ (
      document.getElementById("sizing-harness-vp")
    );

    expect(getComputedStyle(bgSurface).overflow).toBe("hidden");
    expect(getComputedStyle(chartFrame).contain).toContain("size");

    for (const [width, height] of [
      ["1201.35px", "702.65px"],
      ["1205.75px", "707.33px"],
      ["1211.5px", "711.8px"],
    ]) {
      vp.style.width = width;
      vp.style.height = height;
      await waitFrames(6);

      const canvas = /** @type {HTMLCanvasElement} */ (getVegaCanvas());
      const settledHeight = canvas.style.height;
      const settledWidth = canvas.style.width;
      const eventsBefore = windowResizeEvents;

      await waitFrames(8);

      expect(canvas.style.height).toBe(settledHeight);
      expect(canvas.style.width).toBe(settledWidth);
      expect(bgSurface.scrollHeight).toBeLessThanOrEqual(
        bgSurface.clientHeight,
      );
      expect(bgSurface.scrollWidth).toBeLessThanOrEqual(bgSurface.clientWidth);
      expect(windowResizeEvents - eventsBefore).toBeLessThanOrEqual(1);
    }
  });

  test("renders sithick chart inside EodashProcess normal panel without horizontal overflow or height oscillation", async () => {
    areChartsSeparateLayout.value = false;
    chartData.value = {};
    chartSpec.value = buildSithickSpec();

    await mountComponent(ChartPanelHarness, {
      props: {
        mode: "process",
        viewportWidth: "1366.4px",
        viewportHeight: "864.6px",
      },
    });

    await expect.poll(() => getVegaCanvas()?.height ?? 0).toBeGreaterThan(0);

    const processContent = /** @type {HTMLElement} */ (
      document.querySelector(".eodash-process-content")
    );
    const chartWrapper = /** @type {HTMLElement} */ (
      document.querySelector(".eodash-chart-wrapper")
    );
    const vp = /** @type {HTMLElement} */ (
      document.getElementById("sizing-harness-vp")
    );

    expect(getComputedStyle(processContent).overflowX).toBe("hidden");
    expect(getComputedStyle(processContent).scrollbarGutter).toContain(
      "stable",
    );
    // Ensure .eodash-process-body flex height chain stretches chart well past its 180px minimum
    expect(chartWrapper.clientHeight).toBeGreaterThan(220);

    for (const [width, height] of [
      ["1280.6px", "768.4px"],
      ["1403.75px", "901.35px"],
    ]) {
      vp.style.width = width;
      vp.style.height = height;
      await waitFrames(6);

      const canvas = /** @type {HTMLCanvasElement} */ (getVegaCanvas());
      const settledHeight = canvas.style.height;
      const eventsBefore = windowResizeEvents;

      await waitFrames(8);

      expect(canvas.style.height).toBe(settledHeight);
      expect(processContent.scrollWidth).toBeLessThanOrEqual(
        processContent.clientWidth,
      );
      expect(windowResizeEvents - eventsBefore).toBeLessThanOrEqual(1);
    }
  });

  test("mounts Vega UI parameter bindings outside view.container() without overflowing chart-wrapper and forwards activity", async () => {
    areChartsSeparateLayout.value = true;
    chartData.value = {};
    const specWithBindings =
      /** @type {import("vega-embed").VisualizationSpec & { params?: unknown[] }} */ (
        buildSithickSpec()
      );
    specWithBindings.params = [
      {
        name: "metric_choice",
        value: "mean",
        bind: {
          input: "select",
          options: ["mean", "max"],
          labels: ["Mean Sea Ice Thickness", "Maximum Sea Ice Thickness"],
          name: "Statistic: ",
        },
      },
      {
        name: "scenario_choice",
        value: "baseline",
        bind: {
          input: "select",
          options: ["baseline", "projected"],
          labels: ["Observed Baseline", "Projected Forecast"],
          name: "Series: ",
        },
      },
    ];
    chartSpec.value = specWithBindings;

    /** @type {CustomEvent[]} */
    const activities = [];
    /** @param {Event} e */
    const onActivity = (e) => activities.push(/** @type {CustomEvent} */ (e));
    document.addEventListener("eox:activity", onActivity);

    try {
      await mountComponent(ChartPanelHarness, {
        props: {
          mode: "fullscreen",
          viewportWidth: "1200px",
          viewportHeight: "702px",
        },
      });

      await expect.poll(() => getVegaCanvas()?.height ?? 0).toBeGreaterThan(0);
      await expect
        .poll(
          () =>
            document.querySelectorAll(".eodash-chart-bindings select").length,
        )
        .toBe(2);

      const bgSurface = /** @type {HTMLElement} */ (
        document.querySelector("#harness-fs-panel .bg-surface")
      );
      const innerChartWrapper = /** @type {HTMLElement} */ (
        getEoxChart()?.shadowRoot?.querySelector(".chart-wrapper")
      );

      await waitFrames(6);

      // Inner Vega container must only hold the canvas with zero overflowing bindings
      expect(innerChartWrapper.scrollHeight).toBeLessThanOrEqual(
        innerChartWrapper.clientHeight,
      );
      expect(bgSurface.scrollHeight).toBeLessThanOrEqual(
        bgSurface.clientHeight,
      );

      // Verify binding change forwards standardized eox:activity
      const selectEl = /** @type {HTMLSelectElement} */ (
        document.querySelector(".eodash-chart-bindings select")
      );
      selectEl.value = "max";
      const changeEvt = new Event("change", { bubbles: true });
      Object.defineProperty(changeEvt, "isUser", { value: true });
      selectEl.dispatchEvent(changeEvt);

      expect(activities.length).toBe(1);
      expect(activities[0].detail).toMatchObject({
        element: "eox-chart",
        action: "change:binding",
        payload: {
          name: "metric_choice",
          value: "max",
        },
      });
    } finally {
      document.removeEventListener("eox:activity", onActivity);
    }
  });

  test("prevents runaway vertical growth on non-fit-y and vconcat specs", async () => {
    areChartsSeparateLayout.value = false;
    chartData.value = {};

    // 1. Line chart with autosize: 'fit-x' keeps container height bounded to chart-frame
    chartSpec.value = /** @type {import("vega-embed").VisualizationSpec} */ ({
      ...buildSithickSpec(),
      autosize: "fit-x",
    });

    await mountComponent(ChartPanelHarness, {
      props: {
        mode: "process",
        viewportWidth: "1280px",
        viewportHeight: "800px",
      },
    });

    await expect.poll(() => getVegaCanvas()?.height ?? 0).toBeGreaterThan(0);
    await waitFrames(10);

    const frame = /** @type {HTMLElement} */ (
      document.querySelector(".chart-frame")
    );
    const canvas = /** @type {HTMLCanvasElement} */ (getVegaCanvas());
    const initialFitXStyleHeight = canvas.style.height;
    await waitFrames(10);
    expect(canvas.style.height).toBe(initialFitXStyleHeight);
    expect(canvas.getBoundingClientRect().height).toBeLessThanOrEqual(
      frame.clientHeight + 1,
    );

    // 2. Multi-view vconcat spec switches to intrinsic-height-layout without forcing height: 'container'
    chartSpec.value = /** @type {import("vega-embed").VisualizationSpec} */ ({
      $schema: "https://vega.github.io/schema/vega-lite/v5.json",
      data: { values: sithickResult.sithick },
      vconcat: [
        {
          height: 110,
          mark: "line",
          encoding: {
            x: { field: "datetime", type: "temporal" },
            y: { field: "mean", type: "quantitative" },
          },
        },
        {
          height: 90,
          mark: "area",
          encoding: {
            x: { field: "datetime", type: "temporal" },
            y: { field: "max", type: "quantitative" },
          },
        },
      ],
    });

    await expect
      .poll(() =>
        document
          .querySelector(".eodash-chart-wrapper")
          ?.classList.contains("intrinsic-height-layout"),
      )
      .toBe(true);
    await waitFrames(10);

    const vconcatHeightFirst = getVegaCanvas()?.style.height;
    await waitFrames(8);
    expect(getVegaCanvas()?.style.height).toBe(vconcatHeightFirst);
  });

  test("preserves chart options summary icon dimensions and disables Vega fullscreen action", async () => {
    chartData.value = {};
    chartSpec.value = buildSithickSpec();

    await mountComponent(EodashChart, {
      props: {
        vegaEmbedOptions: { actions: true },
      },
    });

    await expect.poll(() => getVegaCanvas()?.height ?? 0).toBeGreaterThan(0);

    const eoxChart =
      /** @type {HTMLElement & { opt?: Record<string, unknown>; shadowRoot: ShadowRoot }} */ (
        getEoxChart()
      );
    expect(eoxChart.opt).toEqual({ actions: { fullscreen: false } });

    const summary = /** @type {HTMLElement} */ (
      eoxChart.shadowRoot.querySelector("summary")
    );
    const summarySvg = /** @type {SVGElement} */ (
      eoxChart.shadowRoot.querySelector("summary svg")
    );

    expect(summary.getBoundingClientRect().width).toBe(26);
    expect(summary.getBoundingClientRect().height).toBe(26);
    expect(summarySvg.getBoundingClientRect().width).toBe(14);
    expect(summarySvg.getBoundingClientRect().height).toBe(14);
    expect(
      eoxChart.shadowRoot.querySelector(".vega-actions .vega-fullscreen"),
    ).toBeNull();

    // Constrain wrapper to its 180px minimum height and verify opened actions menu fits inside .chart-frame
    const wrapper = /** @type {HTMLElement} */ (
      document.querySelector(".eodash-chart-wrapper")
    );
    const frame = /** @type {HTMLElement} */ (
      document.querySelector(".chart-frame")
    );
    wrapper.style.height = "180px";
    wrapper.style.maxHeight = "180px";
    await waitFrames(4);

    const details = /** @type {HTMLDetailsElement} */ (
      eoxChart.shadowRoot.querySelector("details")
    );
    details.open = true;
    await waitFrames(2);

    const actionsMenu = /** @type {HTMLElement} */ (
      eoxChart.shadowRoot.querySelector(".vega-actions")
    );
    const actionLinks = Array.from(
      eoxChart.shadowRoot.querySelectorAll(".vega-actions a"),
    );
    expect(actionLinks.length).toBeGreaterThanOrEqual(5);
    const frameRect = frame.getBoundingClientRect();
    const menuRect = actionsMenu.getBoundingClientRect();
    expect(menuRect.top).toBeGreaterThanOrEqual(frameRect.top);
    expect(menuRect.bottom).toBeLessThanOrEqual(frameRect.bottom);
    const lastLinkRect =
      actionLinks[actionLinks.length - 1].getBoundingClientRect();
    expect(lastLinkRect.bottom).toBeLessThanOrEqual(frameRect.bottom + 1);
  });

  test("preserves natural canvas width and local horizontal scroll on wide multi-view vconcat/hconcat specs without squishing", async () => {
    areChartsSeparateLayout.value = false;
    chartData.value = {};
    chartSpec.value = /** @type {import("vega-embed").VisualizationSpec} */ ({
      $schema: "https://vega.github.io/schema/vega-lite/v5.json",
      background: "white",
      padding: 5,
      autosize: "pad",
      data: {
        values: [
          {
            total_price: "4073622.346039497",
            total_solar_pot: 2345.8593813423295,
            Brownfield_Total: 0.44,
            build_area: 839.09,
            sealed_area: 3574.886635601965,
            area: 21854.197135405026,
            solar_pot_djf: 0.01595563492282951,
            solar_pot_jja: 0.03573741520720347,
            solar_pot_mam: 0.03541182381981656,
            solar_pot_son: 0.020236492415968848,
          },
        ],
      },
      vconcat: [
        {
          title: "Property Snapshot",
          spacing: 10,
          hconcat: [
            {
              width: 130,
              mark: "text",
              encoding: {
                text: {
                  field: "total_price",
                  type: "quantitative",
                  format: ".3s",
                },
              },
              title: ["Estimated", "Plot Price (EUR)"],
            },
            {
              width: 130,
              mark: "text",
              encoding: {
                text: {
                  field: "Brownfield_Total",
                  type: "quantitative",
                  format: ".0%",
                },
              },
              title: ["Brownfield", "Probability"],
            },
            {
              width: 130,
              mark: "text",
              encoding: {
                text: {
                  field: "total_solar_pot",
                  type: "quantitative",
                  format: ".0f",
                },
              },
              title: ["Estimated Solar", "Yield (MWh/year)"],
            },
          ],
        },
        {
          spacing: 20,
          resolve: { scale: { color: "independent" } },
          hconcat: [
            {
              title: "Area Usage (m2)",
              width: 180,
              height: 70,
              transform: [
                {
                  fold: ["area", "sealed_area", "build_area"],
                  as: ["Type", "m2"],
                },
              ],
              mark: { type: "bar", cornerRadiusEnd: 3 },
              encoding: {
                x: { field: "Type", type: "nominal" },
                y: { field: "m2", type: "quantitative", axis: null },
              },
            },
            {
              title: "Solar Yield (kWh/m2)",
              width: 230,
              height: 70,
              transform: [
                {
                  fold: [
                    "solar_pot_djf",
                    "solar_pot_mam",
                    "solar_pot_jja",
                    "solar_pot_son",
                  ],
                  as: ["Season", "MWh"],
                },
              ],
              mark: { type: "bar", cornerRadiusEnd: 3 },
              encoding: {
                x: { field: "Season", type: "nominal" },
                y: { field: "MWh", type: "quantitative", axis: null },
              },
            },
          ],
        },
      ],
      config: {
        view: { stroke: "transparent" },
        title: { fontSize: 11, anchor: "middle", dy: -5 },
        axis: { domain: false, ticks: false, labelFontSize: 10 },
      },
    });

    await mountComponent(ChartPanelHarness, {
      props: {
        mode: "process",
        viewportWidth: "1280px",
        viewportHeight: "860px",
      },
    });

    await expect.poll(() => getVegaCanvas()?.width ?? 0).toBeGreaterThan(400);
    await waitFrames(8);

    const chartFrame = /** @type {HTMLElement} */ (
      document.querySelector(".chart-frame")
    );
    const processContent = /** @type {HTMLElement} */ (
      document.querySelector(".eodash-process-content")
    );
    const canvas = /** @type {HTMLCanvasElement} */ (getVegaCanvas());

    const naturalWidth = parseFloat(canvas.style.width);
    expect(naturalWidth).toBeGreaterThan(chartFrame.clientWidth);
    // Canvas rendered box width must match Vega's natural style width (1:1, zero horizontal squishing)
    expect(Math.round(canvas.getBoundingClientRect().width)).toBe(
      Math.round(naturalWidth),
    );
    // Horizontal scrolling happens locally inside .chart-frame while .eodash-process-content stays locked
    expect(getComputedStyle(chartFrame).overflowX).toBe("auto");
    expect(chartFrame.scrollWidth).toBeGreaterThan(chartFrame.clientWidth);
    expect(processContent.scrollWidth).toBeLessThanOrEqual(
      processContent.clientWidth,
    );
  });
});
