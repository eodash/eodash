import { beforeEach, describe, expect, test, vi } from "vitest";
import EodashProcess from "^/EodashProcess/index.vue";
import { poi, comparePoi } from "@/store/states";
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
  form.value = { count: 4, password: "redacted-test-value" };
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
      const form = primeForm();
      const root = /** @type {Element} */ (
        document.querySelector(".eodash-process-container")
      );
      const named = vi.fn();
      const activity = vi.fn();
      root.addEventListener("eodash:process-execute", named);
      root.addEventListener("eox:activity", activity);
      expect(activity).not.toHaveBeenCalled();
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(1);
      expect(named).toHaveBeenCalledOnce();
      expect(activity).toHaveBeenCalledOnce();
      expect(named.mock.calls[0][0].detail).toMatchObject({
        parameters: { count: 4 },
        context: enableCompare ? "compare" : "primary",
        source: "execute-button",
      });
      expect(named.mock.calls[0][0].detail.parameters).not.toHaveProperty(
        "password",
      );
      form.value.count = 10;
      expect(named.mock.calls[0][0].detail.parameters.count).toBe(4);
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
    root.addEventListener("eodash:process-execute", activity);
    // Allow the existing asynchronous form subscription to attach.
    await new Promise((resolve) => setTimeout(resolve, 250));
    form.dispatchEvent(new CustomEvent("change"));
    await expect.poll(() => state.handle.mock.calls.length).toBe(1);
    expect(activity).not.toHaveBeenCalled();
    const change = Object.assign(new CustomEvent("change"), { isUser: true });
    form.dispatchEvent(change);
    await expect.poll(() => state.handle.mock.calls.length).toBe(2);
    expect(activity).toHaveBeenCalledOnce();
    expect(activity.mock.calls[0][0].detail.source).toBe("auto-execute");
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
      const poiActivity = vi.fn();
      root.addEventListener("eodash:poi-change", poiActivity);
      executeButton()?.click();
      await expect.poll(() => state.handle.mock.calls.length).toBe(1);
      expect(poiActivity).toHaveBeenCalledOnce();
      expect(poiActivity.mock.calls[0][0].detail).toMatchObject({
        poi: enableCompare ? "poi-2" : "poi-1",
        previousPoi: null,
        context: enableCompare ? "compare" : "primary",
      });
    },
  );
});
