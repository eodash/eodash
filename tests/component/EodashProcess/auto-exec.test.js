import { beforeEach, describe, expect, test, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import EodashProcess from "^/EodashProcess/index.vue";
import { processFormState } from "@/utils/states";
import { mountComponent } from "../../support/mount";

// useAutoExec/useInitProcess stay real (they own the option -> button/auto-run
// behaviour); only the network/orchestration seams are stubbed.
vi.mock("@eox/jsonform", () => ({}));
vi.mock("@eox/chart", () => ({}));
vi.mock("@eox/drawtools", () => ({}));
vi.mock("^/EodashChart.vue", () => ({
  default: { name: "EodashChartStub", template: "<div class='chart-stub' />" },
}));

const spies = vi.hoisted(() => {
  const state = { schema: /** @type {any} */ (null) };
  return {
    state,
    // Set in onMounted, after useAutoExec's schema watch is registered.
    initProcess: vi.fn((/** @type {any} */ opts) => {
      if (state.schema) opts.jsonformSchema.value = state.schema;
    }),
    updateJsonformIdentifier: vi.fn(),
    handleProcesses: vi.fn(),
    updateJobsStatus: vi.fn(),
    deleteJob: vi.fn(),
    downloadPreviousResults: vi.fn(),
    loadProcess: vi.fn(),
    getJobStatusUrl: vi.fn(() => "https://status"),
  };
});
vi.mock("^/EodashProcess/methods/handling", () => ({
  initProcess: spies.initProcess,
  updateJsonformIdentifier: spies.updateJsonformIdentifier,
  handleProcesses: spies.handleProcesses,
}));
vi.mock("^/EodashProcess/methods/async", () => ({
  updateJobsStatus: spies.updateJobsStatus,
  deleteJob: spies.deleteJob,
  downloadPreviousResults: spies.downloadPreviousResults,
  loadProcess: spies.loadProcess,
  getJobStatusUrl: spies.getJobStatusUrl,
}));

// A drawtools-bearing field so startProcess has a property to gate on.
const SCHEMA_MANUAL = {
  type: "object",
  properties: {
    aoi: { type: "geojson", options: { drawtools: { layerId: "x" } } },
  },
};
const SCHEMA_AUTO = { ...SCHEMA_MANUAL, options: { execute: true } };

const jsonformEl = () => document.querySelector("eox-jsonform");
const execButton = () =>
  /** @type {HTMLElement | undefined} */ (
    [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Execute"),
    )
  );

/** Prime the raw jsonform element so startProcess passes its gates. */
const primeForm = () => {
  const form = /** @type {any} */ (jsonformEl());
  form.editor = { validate: () => [] };
  form.value = { aoi: ["feature"] };
};

describe("EodashProcess auto-exec option", () => {
  beforeEach(() => {
    spies.state.schema = null;
    spies.initProcess.mockClear();
    spies.handleProcesses.mockClear();
  });

  test("shows the Execute button and runs only on click when execute is unset", async () => {
    spies.state.schema = SCHEMA_MANUAL;
    await mountComponent(EodashProcess);

    await expect.poll(() => jsonformEl()).toBeTruthy();
    await expect.poll(() => execButton()).toBeTruthy();

    // A form change must NOT auto-run the process without the option.
    primeForm();
    jsonformEl()?.dispatchEvent(new Event("change"));
    await flushPromises();
    expect(spies.handleProcesses).not.toHaveBeenCalled();

    execButton()?.click();
    await expect
      .poll(() => spies.handleProcesses.mock.calls.length)
      .toBeGreaterThan(0);
  });

  test("hides the Execute button and auto-runs on form change when execute is true", async () => {
    spies.state.schema = SCHEMA_AUTO;
    await mountComponent(EodashProcess);

    await expect.poll(() => jsonformEl()).toBeTruthy();
    // autoExec true -> the Execute button is never rendered.
    await expect.poll(() => execButton()).toBeFalsy();

    // Retry the dispatch until the change listener attaches (nextTick), spaced
    // past the listener's debounce so a retry cannot keep resetting it.
    primeForm();
    await vi.waitFor(
      () => {
        jsonformEl()?.dispatchEvent(new Event("change"));
        expect(spies.handleProcesses).toHaveBeenCalled();
      },
      { interval: 400, timeout: 5000 },
    );
  });

  test.each([false, true])(
    "auto-runs once on URL hydration without activity and re-runs on user edit (compare=%s)",
    async (enableCompare) => {
      const state = enableCompare
        ? processFormState.compare
        : processFormState.main;
      state.restored.value = { aoi: ["feature"] };
      spies.state.schema = SCHEMA_AUTO;
      try {
        await mountComponent(EodashProcess, { props: { enableCompare } });
        await expect.poll(() => jsonformEl()).toBeTruthy();
        expect(execButton()).toBeFalsy();
        expect(spies.initProcess).toHaveBeenCalledWith(
          expect.objectContaining({ enableCompare }),
        );
        const root = /** @type {Element} */ (
          document.querySelector(".eodash-process-container")
        );
        const activity = vi.fn();
        root.addEventListener("eox:activity", activity);
        primeForm();
        const form = /** @type {import("@eox/jsonform").EOxJSONForm} */ (
          jsonformEl()
        );
        form.dispatchEvent(new Event("change"));
        await expect
          .poll(() => spies.handleProcesses.mock.calls.length)
          .toBe(1);
        expect(activity).not.toHaveBeenCalled();

        // Subsequent non-user normalization events do not re-execute.
        form.value = { aoi: ["normalized-feature"] };
        form.dispatchEvent(new Event("change"));
        await new Promise((resolve) => setTimeout(resolve, 250));
        expect(spies.handleProcesses).toHaveBeenCalledTimes(1);

        form.value = { aoi: ["edited-feature"] };
        form.dispatchEvent(
          Object.assign(new Event("change"), { isUser: true }),
        );
        await expect
          .poll(() => spies.handleProcesses.mock.calls.length)
          .toBe(2);
        expect(execButton()).toBeFalsy();
      } finally {
        state.restored.value = null;
        state.active.value = null;
        state.baseline.value = null;
      }
    },
  );

  test("does not run startProcess when a string drawtools property is empty", async () => {
    spies.state.schema = {
      options: { execute: true },
      type: "object",
      properties: {
        feature: {
          type: "string",
          format: "feature",
          options: { drawtools: { layerId: "geodb-collection" } },
        },
      },
    };
    await mountComponent(EodashProcess);

    await expect.poll(() => jsonformEl()).toBeTruthy();
    const form = /** @type {import("@eox/jsonform").EOxJSONForm} */ (
      jsonformEl()
    );
    form.editor = /** @type {import("@eox/jsonform").EOxJSONForm["editor"]} */ (
      /** @type {unknown} */ ({ validate: () => [] })
    );
    form.value = { feature: "" };

    form.dispatchEvent(new Event("change"));
    await new Promise((r) => setTimeout(r, 300));
    expect(spies.handleProcesses).not.toHaveBeenCalled();
  });

  test("executes type=geojson and type=wkt feature-selection forms and captures implicit baseline defaults cleanly", async () => {
    const state = processFormState.main;
    state.restored.value = null;
    state.active.value = null;
    state.baseline.value = null;
    spies.state.schema = {
      options: { execute: true },
      type: "object",
      properties: {
        time: { type: "string", default: "2024-05-01" },
        sensor: { type: "string", enum: ["S2", "S1"] },
        aoi: {
          type: "geojson",
          format: "feature",
          options: { drawtools: { layerId: "regions" } },
        },
      },
    };
    try {
      await mountComponent(EodashProcess);
      await expect.poll(() => jsonformEl()).toBeTruthy();

      const form = /** @type {import("@eox/jsonform").EOxJSONForm} */ (
        jsonformEl()
      );
      form.editor =
        /** @type {import("@eox/jsonform").EOxJSONForm["editor"]} */ (
          /** @type {unknown} */ ({ validate: () => [] })
        );
      form.value = {
        time: "2024-05-01",
        sensor: "S2",
        aoi: {
          type: "Feature",
          properties: { name: "Alpine" },
          geometry: { type: "Point", coordinates: [11, 47] },
        },
      };

      form.dispatchEvent(new Event("change"));
      await expect.poll(() => spies.handleProcesses.mock.calls.length).toBe(1);
      // Implicit default `sensor: "S2"` must be captured into baseline alongside explicit `time`
      expect(state.baseline.value).toMatchObject({
        time: "2024-05-01",
        sensor: "S2",
      });
    } finally {
      state.restored.value = null;
      state.active.value = null;
      state.baseline.value = null;
    }
  });

  test("hides process reset button once user edits a restored field back to its default and preserves root oneOf baseline discriminator", async () => {
    const state = processFormState.main;
    state.restored.value = { width: 20 };
    state.active.value = { mode: "width", width: 20 };
    state.baseline.value = { mode: "radius", radius: 10 };
    spies.state.schema = {
      oneOf: [
        {
          type: "object",
          properties: {
            mode: { type: "string", default: "radius" },
            radius: { type: "number", default: 10 },
          },
        },
        {
          type: "object",
          properties: {
            mode: { type: "string", default: "width" },
            width: { type: "number", default: 10 },
          },
        },
      ],
    };
    try {
      await mountComponent(EodashProcess);
      await expect.poll(() => jsonformEl()).toBeTruthy();

      const form = /** @type {import("@eox/jsonform").EOxJSONForm} */ (
        jsonformEl()
      );
      // Initial mount on restored second branch must NOT overwrite baseline.mode ("radius") with "width"
      form.value = { mode: "width", width: 20 };
      form.dispatchEvent(new Event("change"));
      expect(state.baseline.value).toEqual({ mode: "radius", radius: 10 });
      expect(
        document.querySelector('[aria-label="Reset process form to default"]'),
      ).toBeTruthy();

      // User switches back to the default branch values -> reset button disappears
      form.value = { mode: "radius", radius: 10 };
      form.dispatchEvent(Object.assign(new Event("change"), { isUser: true }));
      await expect
        .poll(() =>
          document.querySelector(
            '[aria-label="Reset process form to default"]',
          ),
        )
        .toBeFalsy();
      expect(state.restored.value).toBeNull();
    } finally {
      state.restored.value = null;
      state.active.value = null;
      state.baseline.value = null;
    }
  });
});
