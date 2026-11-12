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
      const semantic = vi.fn();
      const activity = vi.fn();
      element.parentElement?.addEventListener(
        "eodash:indicator-change",
        semantic,
      );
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
      expect(semantic).toHaveBeenCalledTimes(1);
      expect(semantic.mock.calls[0][0].detail).toMatchObject({
        id: "indicator-a",
        context: enableCompare ? "compare" : "primary",
      });
      expect(activity).toHaveBeenCalledTimes(1);
      expect(activity.mock.calls[0][0].detail.originalEvent).toBe(event);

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
      expect(semantic.mock.calls[1][0].detail.id).toBeNull();
    },
  );

  test.each([false, undefined])(
    "non-user select still loads but emits no activity (isUser=%s)",
    async (isUser) => {
      await mountAsyncComponent(EodashItemFilter);
      const element = document.querySelector("eox-itemfilter");
      const semantic = vi.fn();
      element?.addEventListener("eodash:indicator-change", semantic);
      const event = /** @type {CustomEvent & { isUser?: boolean }} */ (
        new CustomEvent("select", { detail: { href: "programmatic" } })
      );
      event.isUser = isUser;
      element?.dispatchEvent(event);
      expect(useSTAcStore().loadSelectedSTAC).toHaveBeenCalledWith(
        "programmatic",
      );
      expect(semantic).not.toHaveBeenCalled();
    },
  );

  test("programmatic indicator loads do not claim UI activity", async () => {
    await mountAsyncComponent(EodashItemFilter);
    const semantic = vi.fn();
    const element = document.querySelector("eox-itemfilter");
    element?.addEventListener("eodash:indicator-change", semantic);
    await useSTAcStore().loadSelectedSTAC("programmatic");
    expect(semantic).not.toHaveBeenCalled();
  });

  test("template clicks emit once with native event, but store assignments do not", async () => {
    await mountComponent(EodashLayoutSwitcher, { props: { target: "expert" } });
    const root = document.querySelector("#eodash-layout-switcher");
    const icon = root?.querySelector(".v-icon");
    const semantic = vi.fn();
    const activity = vi.fn();
    root?.addEventListener("eodash:template-change", semantic);
    root?.addEventListener("eox:activity", activity);
    const event = new MouseEvent("click", { bubbles: true });
    icon?.dispatchEvent(event);
    expect(activeTemplate.value).toBe("expert");
    expect(semantic).toHaveBeenCalledTimes(1);
    expect(semantic.mock.calls[0][0].detail).toMatchObject({
      template: "expert",
      previousTemplate: "lite",
    });
    expect(activity.mock.calls[0][0].detail.originalEvent).toBe(event);
    icon?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(semantic).toHaveBeenCalledTimes(1);
    activeTemplate.value = "compare";
    expect(semantic).toHaveBeenCalledTimes(1);
  });
});
