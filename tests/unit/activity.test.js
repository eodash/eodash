import { describe, expect, test, vi } from "vitest";
import { defineComponent, h } from "vue";
import { mountComponent } from "../support/mount";
import {
  dispatchEodashActivity,
  snapshotActivityPayload,
  useEodashActivity,
} from "@/composables/useActivity";

describe("application activity dispatcher", () => {
  test("emits both public events across a shadow boundary with compare context", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: "open" });
    const target = document.createElement("button");
    root.appendChild(target);
    const named = vi.fn();
    const activity = vi.fn();
    host.addEventListener("eodash:date-change", named);
    host.addEventListener("eox:activity", activity);
    const originalEvent = new Event("click");
    try {
      dispatchEodashActivity(
        target,
        "date-change",
        { date: new Date("2026-01-01Z") },
        originalEvent,
        "compare",
      );
      expect(named).toHaveBeenCalledOnce();
      expect(activity).toHaveBeenCalledOnce();
      const event = named.mock.calls[0][0];
      expect(event.detail).toEqual({
        date: "2026-01-01T00:00:00.000Z",
        context: "compare",
      });
      expect(event.bubbles).toBe(true);
      expect(event.composed).toBe(true);
      expect(activity.mock.calls[0][0].detail).toEqual({
        element: "eo-dash",
        action: "date-change",
        payload: event.detail,
        originalEvent,
      });
    } finally {
      host.remove();
    }
  });

  test("snapshots values and removes sensitive parameters and URL authentication", () => {
    const payload = {
      parameters: {
        count: 2,
        token: "redacted-test-value",
        nested: { api_key: "redacted-test-value", label: "visible" },
      },
      url: "https://example.test/path?token=redacted-test-value#private",
    };
    const snapshot = snapshotActivityPayload(payload);
    payload.parameters.count = 9;
    expect(snapshot).toEqual({
      parameters: { count: 2, nested: { label: "visible" } },
      url: "https://example.test/path",
    });
  });

  test("does not retain functions, runtime instances, circular references, or invalid dates", () => {
    /** @type {Record<string, unknown>} */
    const value = {
      label: "keep",
      callback: () => {},
      node: document.createElement("div"),
      date: new Date(NaN),
    };
    value.circular = value;
    expect(snapshotActivityPayload(value)).toEqual({ label: "keep" });
  });

  test.each([
    "results/item?access_token=redacted-test-value#private",
    "./item?access_token=redacted-test-value",
    "?access_token=redacted-test-value#private",
    "ftp://example.test/item?access_token=redacted-test-value",
  ])("redacts query data from relative and non-HTTP URLs: %s", (value) => {
    const sanitized = snapshotActivityPayload(value);
    expect(sanitized).toBe(
      new URL(
        value.split(/[?#]/)[0] || window.location.pathname,
        window.location.href,
      ).href,
    );
    expect(sanitized).not.toContain("redacted-test-value");
  });

  test("does not let caller payload override the compare context", () => {
    const target = new EventTarget();
    const listener = vi.fn();
    target.addEventListener("eodash:indicator-change", listener);
    dispatchEodashActivity(
      target,
      "indicator-change",
      { context: "primary" },
      undefined,
      "compare",
    );
    expect(listener.mock.calls[0][0].detail.context).toBe("compare");
  });

  test("keeps activity within the originating Vue component", async () => {
    const Component = defineComponent({
      setup() {
        const emit = useEodashActivity();
        return () =>
          h(
            "button",
            {
              class: "activity-owner",
              onClick: (event) =>
                emit("template-change", { template: "expert" }, event),
            },
            "Switch",
          );
      },
    });
    await mountComponent(Component);
    const button = /** @type {HTMLButtonElement} */ (
      document.querySelector(".activity-owner")
    );
    const listener = vi.fn();
    button.addEventListener("eox:activity", listener);
    button.click();
    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.calls[0][0].detail.payload.context).toBe("primary");
  });
});
