import { beforeEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";
import ExportState from "^/ExportState.vue";
import { chartSpec, mapEl, mapPosition } from "@/store/states";
import { layerControlFormValue } from "@/utils/states";
import { mountComponent } from "../support/mount";
import registerProjectionDefinition from "@eox/map/src/helpers/register-projection";

// Avoid pulling in the heavy @eox/chart bundle; export just needs a deterministic encoding.
vi.mock("@eox/chart", () => ({
  base64EncodeSpec: (/** @type {unknown} */ spec) =>
    `b64:${JSON.stringify(spec)}`,
}));

const layers = () => [
  {
    type: "Tile",
    visible: true,
    properties: {
      id: "layer-1",
      title: "My Layer",
      // noise under properties
      internalToken: "should-not-leak",
      debugState: { foo: "bar" },
      renderConfig: { tileCache: true },
    },
  },
];

describe("ExportState", () => {
  /** @type {import("vitest").MockInstance} */
  let writeText;

  beforeEach(() => {
    // Module-singleton state read by the export code generators.
    mapPosition.value = [10, 20, 5];
    mapEl.value = null;
    chartSpec.value = null;
    layerControlFormValue.value = {};

    if (!navigator.clipboard) {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.resolve() },
      });
    }
    writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);
  });

  test("hides the chart export button while there is no chart spec", async () => {
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await expect.element(screen.getByText("copy as simple map")).toBeVisible();
    await expect
      .element(screen.getByText("copy as layers configuration"))
      .toBeVisible();
    await expect
      .element(screen.getByText("copy as map tour section"))
      .toBeVisible();
    await expect.element(screen.getByText("copy as chart")).not.toBeVisible();
  });

  test("shows the chart export section when a chart spec is present", async () => {
    chartSpec.value = /** @type {import("vega-embed").VisualizationSpec} */ ({
      mark: "line",
    });
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await expect.element(screen.getByText("copy as chart")).toBeVisible();
    await expect
      .element(screen.getByText("Chart Spec (for export)"))
      .toBeInTheDocument();
  });

  test("exports chart spec with data.url when eodash:resolvedUrl is present", async () => {
    chartSpec.value = /** @type {any} */ ({
      mark: "line",
      data: {
        values: [{ a: 1 }, { a: 2 }],
        "eodash:resolvedUrl": "https://example.com/items.json",
      },
    });
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await screen.getByText("copy as chart").click();

    await expect.poll(() => writeText).toHaveBeenCalled();
    const [text] = writeText.mock.calls[0];
    expect(text).toContain("https://example.com/items.json");
    expect(text).not.toContain('"values":');
  });

  test("renders the cleaned layers configuration from getLayers", async () => {
    await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await expect
      .poll(() => document.querySelector(".code-block")?.textContent)
      .toContain("layer-1");

    const config = document.querySelector(".code-block")?.textContent ?? "";
    // kept: visible, and id/title under properties
    expect(config).toContain("My Layer");
    expect(config).toContain("visible");
    // stripped: everything else under properties
    expect(config).not.toContain("internalToken");
    expect(config).not.toContain("debugState");
    expect(config).not.toContain("renderConfig");
  });

  test("copies the map entry code to the clipboard", async () => {
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await screen.getByText("copy as simple map").click();

    await expect.poll(() => writeText).toHaveBeenCalled();
    const [text] = writeText.mock.calls[0];
    expect(text).toContain('zoom="5"');
    expect(text).toContain("center=[10,20]");
    expect(text).toContain('projection="EPSG:3857"');
    expect(text).toContain("layer-1");

    await expect.element(screen.getByText("copied!")).toBeInTheDocument();
  });

  test("exports the globe projection in 3D", async () => {
    // eox-map reads "globe" as its projection while the globe is shown
    mapEl.value = /** @type {any} */ ({ projection: "globe" });
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await screen.getByText("copy as map tour section").click();

    await expect
      .poll(() => writeText)
      .toHaveBeenCalledWith(expect.stringContaining('projection="globe"'));
  });

  test("exports the center in map units, the way eox-map reads it in other projections", async () => {
    registerProjectionDefinition(
      "EPSG:5041",
      "+proj=stere +lat_0=90 +lat_ts=90 +lon_0=0 +k=0.994 +x_0=2000000 " +
        "+y_0=2000000 +datum=WGS84 +units=m +no_defs",
    );
    mapEl.value = /** @type {any} */ ({ projection: "EPSG:5041" });
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    await screen.getByText("copy as simple map").click();

    await expect.poll(() => writeText).toHaveBeenCalled();
    const [text] = writeText.mock.calls[0];
    const [x, y] = JSON.parse(text.match(/center=(\[[^\]]+\])/)[1]);
    expect(x).toBeCloseTo(3540091.66, 0);
    expect(y).toBeCloseTo(-6734293.83, 0);
  });

  test("reverts the copied indicator after two seconds", async () => {
    const { screen } = await mountComponent(ExportState, {
      props: { modelValue: true, getLayers: layers },
    });

    // Fake timers only after mounting: mount's flushPromises and retriable assertions need real timers.
    vi.useFakeTimers();
    try {
      await screen.getByText("copy as simple map").click();
      await vi.advanceTimersByTimeAsync(0);
      expect(screen.getByText("copied!").query()).toBeTruthy();

      await vi.advanceTimersByTimeAsync(2000);
      await nextTick();
      expect(screen.getByText("copied!").query()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
