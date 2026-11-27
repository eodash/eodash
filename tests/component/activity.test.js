import { describe, expect, test, vi } from "vitest";
import { defineComponent, h } from "vue";
import { mountComponent } from "../support/mount";
import { useEodashActivity } from "@/composables/useActivity";

describe("application activity component boundary", () => {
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
