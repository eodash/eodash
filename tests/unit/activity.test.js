import { describe, expect, test, vi } from "vitest";
import { dispatchEodashActivity } from "@/composables/useActivity";

describe("application activity dispatcher", () => {
  test("emits eox:activity across a shadow boundary with compare context", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: "open" });
    const target = document.createElement("button");
    root.appendChild(target);
    const activity = vi.fn();
    host.addEventListener("eox:activity", activity);
    const originalEvent = new Event("click");
    try {
      dispatchEodashActivity(
        target,
        "date-change",
        { date: "2026-01-01T00:00:00.000Z" },
        originalEvent,
        "compare",
      );
      expect(activity).toHaveBeenCalledOnce();
      const event = activity.mock.calls[0][0];
      expect(event.bubbles).toBe(true);
      expect(event.composed).toBe(true);
      expect(event.detail).toEqual({
        element: "eo-dash",
        action: "date-change",
        payload: {
          date: "2026-01-01T00:00:00.000Z",
          context: "compare",
        },
        originalEvent,
      });
    } finally {
      host.remove();
    }
  });

  test("does not let caller payload override the compare context", () => {
    const target = new EventTarget();
    const listener = vi.fn();
    target.addEventListener("eox:activity", listener);
    dispatchEodashActivity(
      target,
      "indicator-change",
      { context: "primary" },
      undefined,
      "compare",
    );
    expect(listener.mock.calls[0][0].detail.payload.context).toBe("compare");
  });
});
