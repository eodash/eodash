import { describe, expect, test, vi } from "vitest";
import { useSelectionActivity } from "@/composables/useSelectionActivity";

const emitActivity = vi.hoisted(() => vi.fn());
vi.mock("@/composables/useActivity", async (importOriginal) => ({
  .../** @type {object} */ (await importOriginal()),
  useEodashActivity: () => emitActivity,
}));

describe("selection interaction attribution", () => {
  test.each(["primary", "compare"])(
    "reports snapshot-safe item payload in %s",
    (context) => {
      const { select } = useSelectionActivity(
        "item-change",
        () => /** @type {'primary' | 'compare'} */ (context),
      );
      const event = Object.assign(
        new CustomEvent("select", { detail: { id: "item-a" } }),
        { isUser: true },
      );
      select(event, { id: "item-a", collection: "collection-a" });
      expect(emitActivity).toHaveBeenLastCalledWith(
        "item-change",
        {
          id: "item-a",
          href: null,
          title: null,
          collection: "collection-a",
        },
        event,
        context,
      );
      select(event, null);
      expect(emitActivity).toHaveBeenLastCalledWith(
        "item-change",
        {
          id: null,
          href: null,
          title: null,
          collection: null,
        },
        event,
        context,
      );
    },
  );

  test.each([false, undefined])(
    "non-user item events neither emit nor suppress child activity (isUser=%s)",
    (isUser) => {
      emitActivity.mockClear();
      const { select, onActivity } = useSelectionActivity(
        "item-change",
        () => "primary",
      );
      const event = /** @type {CustomEvent & { isUser?: boolean }} */ (
        new CustomEvent("select", { detail: { id: "a" } })
      );
      event.isUser = isUser;
      select(event, { id: "a" });
      expect(emitActivity).not.toHaveBeenCalled();
      const activity = new CustomEvent("eox:activity", {
        detail: { action: "select", payload: { id: "a" } },
      });
      const stop = vi.spyOn(activity, "stopPropagation");
      onActivity(activity);
      expect(stop).not.toHaveBeenCalled();
    },
  );

  test("deduplicates only the handled selection, once, within the same interaction", async () => {
    const { select, onActivity } = useSelectionActivity(
      "item-change",
      () => "primary",
    );
    const target = document.createElement("div");
    target.addEventListener("select", (event) =>
      select(
        Object.assign(/** @type {CustomEvent} */ (event), { isUser: true }),
        { id: "a" },
      ),
    );
    target.addEventListener("eox:activity", (event) =>
      onActivity(/** @type {CustomEvent} */ (event)),
    );
    const parent = document.createElement("div");
    parent.append(target);
    const received = vi.fn();
    parent.addEventListener("eox:activity", received);
    /** @param {string} action @param {string} id */
    const activity = (action, id) =>
      target.dispatchEvent(
        new CustomEvent("eox:activity", {
          bubbles: true,
          detail: { action, payload: { id } },
        }),
      );
    activity("select", "a");
    expect(received).toHaveBeenCalledTimes(1);
    target.dispatchEvent(new CustomEvent("select", { detail: { id: "a" } }));
    activity("filter", "a");
    activity("select", "b");
    expect(received).toHaveBeenCalledTimes(3);
    activity("select", "a");
    expect(received).toHaveBeenCalledTimes(3);
    activity("select", "a");
    expect(received).toHaveBeenCalledTimes(4);
    target.dispatchEvent(new CustomEvent("select", { detail: { id: "a" } }));
    await Promise.resolve();
    activity("select", "a");
    expect(received).toHaveBeenCalledTimes(5);
  });
});
