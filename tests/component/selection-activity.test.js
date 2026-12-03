import { beforeEach, describe, expect, test, vi } from "vitest";
import EodashItemFilter from "^/EodashItemFilter.vue";
import EodashLayoutSwitcher from "^/EodashLayoutSwitcher.vue";
import { activeTemplate } from "@/store/states";
import { useSTAcStore } from "@/store/stac";
import { mountAsyncComponent, mountComponent } from "../support/mount";

vi.mock("@eox/itemfilter", () => ({}));

describe("selection activity", () => {
  beforeEach(() => {
    activeTemplate.value = "lite";
  });

  test.each([false, true])(
    "attributes indicator selection and clear (compare=%s)",
    async (enableCompare) => {
      await mountAsyncComponent(EodashItemFilter, { props: { enableCompare } });
      const element = document.querySelector("eox-itemfilter");
      if (!element) throw new Error("Missing itemfilter");
      const activity = vi.fn();
      element.parentElement?.addEventListener("eox:activity", activity);
      const selection = {
        id: "indicator-a",
        href: "collection-a",
        title: "Indicator A",
      };
      const event = Object.assign(
        new CustomEvent("select", { detail: selection }),
        { isUser: true },
      );
      element.dispatchEvent(event);
      element.dispatchEvent(
        new CustomEvent("eox:activity", {
          bubbles: true,
          detail: { action: "select", payload: { ...selection } },
        }),
      );
      expect(activity).toHaveBeenCalledTimes(1);
      expect(activity.mock.calls[0][0].detail).toMatchObject({
        element: "eo-dash",
        action: "indicator-change",
        payload: {
          id: "indicator-a",
          context: enableCompare ? "compare" : "primary",
        },
        originalEvent: event,
      });

      element.dispatchEvent(
        new CustomEvent("eox:activity", {
          bubbles: true,
          detail: { action: "filter", payload: {} },
        }),
      );
      expect(activity).toHaveBeenCalledTimes(2);
      element.dispatchEvent(
        Object.assign(new CustomEvent("select", { detail: null }), {
          isUser: true,
        }),
      );
      expect(activity.mock.calls[2][0].detail.payload.id).toBeNull();
    },
  );

  test.each([false, undefined])(
    "non-user select still loads but emits no activity (isUser=%s)",
    async (isUser) => {
      await mountAsyncComponent(EodashItemFilter);
      const element = document.querySelector("eox-itemfilter");
      const activity = vi.fn();
      element?.parentElement?.addEventListener("eox:activity", activity);
      const event = /** @type {CustomEvent & { isUser?: boolean }} */ (
        new CustomEvent("select", { detail: { href: "programmatic" } })
      );
      event.isUser = isUser;
      element?.dispatchEvent(event);
      expect(useSTAcStore().loadSelectedSTAC).toHaveBeenCalledWith(
        "programmatic",
      );
      expect(activity).not.toHaveBeenCalled();
    },
  );

  test("programmatic indicator loads do not claim UI activity", async () => {
    await mountAsyncComponent(EodashItemFilter);
    const activity = vi.fn();
    const element = document.querySelector("eox-itemfilter");
    element?.parentElement?.addEventListener("eox:activity", activity);
    await useSTAcStore().loadSelectedSTAC("programmatic");
    expect(activity).not.toHaveBeenCalled();
  });

  test("template clicks emit once with native event, but store assignments do not", async () => {
    await mountComponent(EodashLayoutSwitcher, { props: { target: "expert" } });
    const root = document.querySelector("#eodash-layout-switcher");
    const icon = root?.querySelector(".v-icon");
    const activity = vi.fn();
    root?.addEventListener("eox:activity", activity);
    const event = new MouseEvent("click", { bubbles: true });
    icon?.dispatchEvent(event);
    expect(activeTemplate.value).toBe("expert");
    expect(activity).toHaveBeenCalledTimes(1);
    expect(activity.mock.calls[0][0].detail).toMatchObject({
      element: "eo-dash",
      action: "template-change",
      payload: {
        template: "expert",
        previousTemplate: "lite",
      },
      originalEvent: event,
    });
    icon?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(activity).toHaveBeenCalledTimes(1);
    activeTemplate.value = "compare";
    expect(activity).toHaveBeenCalledTimes(1);
  });
});
