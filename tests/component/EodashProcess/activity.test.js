import { beforeEach, describe, expect, test, vi } from "vitest";
import EodashProcess from "^/EodashProcess/index.vue";
import { indicator, poi, comparePoi } from "@/store/states";
import { mountComponent } from "../../support/mount";

vi.mock("@eox/jsonform", () => ({}));
vi.mock("@eox/chart", () => ({}));
vi.mock("@eox/drawtools", () => ({}));
vi.mock("^/EodashChart.vue", () => ({ default: { template: "<div />" } }));
vi.mock("^/EodashProcess/ProcessList.vue", () => ({
  default: { template: "<div />" },
}));
const state = vi.hoisted(() => ({
  auto: false,
  invalid: false,
  handle: vi.fn(),
}));
vi.mock("^/EodashProcess/methods/handling", () => ({
  initProcess: (
    /** @type {{ jsonformSchema: { value: unknown } }} */ options,
  ) => {
    options.jsonformSchema.value = {
      type: "object",
      properties: { count: { type: "number" } },
      options: { execute: state.auto },
    };
  },
  updateJsonformIdentifier: vi.fn(),
  handleProcesses: state.handle,
}));
vi.mock("^/EodashProcess/methods/async", () => ({ updateJobsStatus: vi.fn() }));

/** @returns {HTMLElement & {value: Record<string, unknown>, editor: { validate: () => unknown[] }}} */
function primeForm() {
  const form = /** @type {ReturnType<typeof primeForm>} */ (
    document.querySelector("eox-jsonform")
  );
  form.value = { count: 4 };
  form.editor = {
    validate: () => (state.invalid ? [{ message: "invalid" }] : []),
  };
  return form;
}

/** @returns {HTMLButtonElement | undefined} */
function executeButton() {
  return [...document.querySelectorAll("button")].find((button) =>
    button.textContent?.includes("Execute"),
  );
}

describe("process execution activity", () => {
  beforeEach(() => {
    state.auto = false;
    state.invalid = false;
    state.handle.mockClear();
  });

  test.each([false, true])(
    "reports a validated click once with its context (compare=%s)",
    async (enableCompare) => {
      await mountComponent(EodashProcess, { props: { enableCompare } });
      await expect.poll(() => executeButton()).toBeTruthy();
      primeForm();
      const root = /** @type {Element} */ (
        document.querySelector(".eodash-process-container")
      );
      const activity = vi.fn();
      root.addEventListener("eox:activity", activity);
      expect(activity).not.toHaveBeenCalled();
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(1);
      expect(activity).toHaveBeenCalledOnce();
      expect(activity.mock.calls[0][0].detail).toMatchObject({
        element: "eo-dash",
        action: "process-execute",
        payload: {
          parameters: { count: 4 },
          context: enableCompare ? "compare" : "primary",
          source: "execute-button",
        },
      });
    },
  );

  test("does not report an execution blocked by validation", async () => {
    state.invalid = true;
    await mountComponent(EodashProcess);
    await expect.poll(() => executeButton()).toBeTruthy();
    primeForm();
    const root = /** @type {Element} */ (
      document.querySelector(".eodash-process-container")
    );
    const activity = vi.fn();
    root.addEventListener("eox:activity", activity);
    executeButton()?.click();
    expect(state.handle).not.toHaveBeenCalled();
    expect(activity).not.toHaveBeenCalled();
  });

  test("reports auto-execution only when a form change carries user provenance", async () => {
    state.auto = true;
    await mountComponent(EodashProcess);
    await expect
      .poll(() => document.querySelector("eox-jsonform"))
      .toBeTruthy();
    const form = primeForm();
    const root = /** @type {Element} */ (
      document.querySelector(".eodash-process-container")
    );
    const activity = vi.fn();
    root.addEventListener("eox:activity", activity);
    // Allow the existing asynchronous form subscription to attach.
    await new Promise((resolve) => setTimeout(resolve, 250));
    form.dispatchEvent(new CustomEvent("change"));
    await expect.poll(() => state.handle.mock.calls.length).toBe(1);
    expect(activity).not.toHaveBeenCalled();
    const change = Object.assign(new CustomEvent("change"), { isUser: true });
    form.dispatchEvent(change);
    await expect.poll(() => state.handle.mock.calls.length).toBe(2);
    expect(activity).toHaveBeenCalledOnce();
    expect(activity.mock.calls[0][0].detail).toMatchObject({
      element: "eo-dash",
      action: "process-execute",
      payload: { source: "auto-execute" },
    });
  });

  test.each([false, true])(
    "reports poi-change when user-initiated execution updates active POI (compare=%s)",
    async (enableCompare) => {
      poi.value = "";
      comparePoi.value = "";
      state.handle.mockImplementation(() => {
        if (enableCompare) comparePoi.value = "poi-2";
        else poi.value = "poi-1";
        return Promise.resolve();
      });
      await mountComponent(EodashProcess, { props: { enableCompare } });
      await expect.poll(() => executeButton()).toBeTruthy();
      primeForm();
      const root = /** @type {Element} */ (
        document.querySelector(".eodash-process-container")
      );
      const activity = vi.fn();
      root.addEventListener("eox:activity", activity);
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(1);
      const poiCall = activity.mock.calls.find(
        ([e]) => e.detail.action === "poi-change",
      );
      expect(poiCall).toBeTruthy();
      expect(poiCall?.[0].detail).toMatchObject({
        element: "eo-dash",
        action: "poi-change",
        payload: {
          poi: enableCompare ? "poi-2" : "poi-1",
          previousPoi: null,
          context: enableCompare ? "compare" : "primary",
        },
      });
    },
  );

  test("reports process-download when clicking Download results button", async () => {
    state.handle.mockImplementation(({ processResults }) => {
      processResults.value = ["https://example.com/result.tif?token=secret"];
      return Promise.resolve();
    });
    vi.spyOn(window, "confirm").mockReturnValue(false);
    await mountComponent(EodashProcess);
    await expect.poll(() => executeButton()).toBeTruthy();
    primeForm();
    executeButton()?.click();
    await expect.poll(() => state.handle.mock.calls.length).toBe(1);
    const downloadBtn = Array.from(document.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Download",
    );
    expect(downloadBtn).toBeTruthy();
    const root = /** @type {Element} */ (
      document.querySelector(".eodash-process-container")
    );
    const activity = vi.fn();
    root.addEventListener("eox:activity", activity);
    downloadBtn?.click();
    expect(activity).toHaveBeenCalledOnce();
    expect(activity.mock.calls[0][0].detail).toMatchObject({
      element: "eo-dash",
      action: "process-download",
      payload: {
        source: "download-button",
        fileCount: 1,
        context: "primary",
      },
    });
  });

  test("includes non-empty active indicator on process events and omits indicator when empty", async () => {
    indicator.value = "";
    state.handle.mockImplementation(({ processResults }) => {
      processResults.value = ["https://example.com/result.tif"];
      return Promise.resolve();
    });
    vi.spyOn(window, "confirm").mockReturnValue(false);
    await mountComponent(EodashProcess);
    await expect.poll(() => executeButton()).toBeTruthy();
    primeForm();
    const root = /** @type {Element} */ (
      document.querySelector(".eodash-process-container")
    );
    const activity = vi.fn();
    root.addEventListener("eox:activity", activity);
    try {
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(1);
      expect("indicator" in activity.mock.calls[0][0].detail.payload).toBe(
        false,
      );
      const downloadBtn = Array.from(document.querySelectorAll("button")).find(
        (b) => b.textContent?.trim() === "Download",
      );
      downloadBtn?.click();
      expect("indicator" in activity.mock.calls[1][0].detail.payload).toBe(
        false,
      );

      indicator.value = "NO2";
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(2);
      expect(activity.mock.calls[2][0].detail.payload.indicator).toBe("NO2");
    } finally {
      indicator.value = "";
    }
  });
});
