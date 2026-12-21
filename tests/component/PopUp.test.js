import { describe, expect, test, vi } from "vitest";
import { h } from "vue";
import PopUp from "^/PopUp.vue";
import { compareIndicator, comparePoi, indicator } from "@/store/states";
import { mountAsyncComponent, mountComponent } from "../support/mount";

const divWidget = {
  id: "popup-widget",
  type: "web-component",
  widget: {
    tagName: "div",
    link: () => Promise.resolve({}),
    properties: { class: "injected-widget" },
  },
};

describe("PopUp", () => {
  test("renders nothing while closed", async () => {
    await mountComponent(PopUp, {
      props: { modelValue: false },
      slots: { default: () => h("div", { class: "slot-content" }, "Hidden") },
    });

    expect(document.querySelector(".slot-content")).toBeNull();
  });

  test("renders default slot content when open", async () => {
    const { screen } = await mountComponent(PopUp, {
      props: { modelValue: true },
      slots: { default: () => h("div", { class: "slot-content" }, "Visible") },
    });

    await expect.element(screen.getByText("Visible")).toBeInTheDocument();
  });

  test("renders the configured widget when open", async () => {
    await mountAsyncComponent(PopUp, {
      props: { modelValue: true, widget: divWidget },
    });

    await expect
      .poll(() => document.querySelector(".injected-widget"))
      .toBeTruthy();
  });

  test("renders a close button by default and closes the dialog on click", async () => {
    const onUpdate = vi.fn();
    const { screen } = await mountComponent(PopUp, {
      props: { modelValue: true, "onUpdate:modelValue": onUpdate },
      slots: { default: () => h("div", { class: "slot-content" }, "Closable") },
    });

    const closeBtn = screen.getByRole("button", { name: "Close" });
    await expect.element(closeBtn).toBeVisible();

    await closeBtn.click();

    expect(onUpdate).toHaveBeenCalledWith(false);
  });

  test("hides the close button when closable is false", async () => {
    const { screen } = await mountComponent(PopUp, {
      props: { modelValue: true, closable: false },
      slots: {
        default: () => h("div", { class: "slot-content" }, "Non-closable"),
      },
    });

    await expect.element(screen.getByText("Non-closable")).toBeVisible();
    expect(document.querySelector('button[aria-label="Close"]')).toBeNull();
  });

  test("scrolls tall content inside the popup body", async () => {
    const { screen } = await mountComponent(PopUp, {
      props: { modelValue: true, height: "400px" },
      slots: {
        default: () =>
          h("div", { style: { height: "1200px" } }, "Tall content"),
      },
    });
    const body = screen
      .getByText("Tall content")
      .element()
      .closest(".popup-body");
    if (!body) throw new Error("Missing popup body");

    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    body.scrollTop = 500;
    expect(body.scrollTop).toBe(500);
  });

  test("forwards activity from teleported content to the popup host once", async () => {
    const onActivity = vi.fn();
    const detail = { action: "test" };
    const { screen } = await mountComponent(PopUp, {
      props: { modelValue: true, "onEox:activity": onActivity },
      slots: { default: () => h("div", "Activity source") },
    });

    screen
      .getByText("Activity source")
      .element()
      .dispatchEvent(
        new CustomEvent("eox:activity", {
          detail,
          bubbles: true,
          composed: true,
        }),
      );

    expect(onActivity).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ detail }),
    );
  });

  test("enriches teleported child eox-* activity at popup host boundary", async () => {
    indicator.value = "NO2";
    try {
      const onActivity = vi.fn();
      const { screen } = await mountComponent(PopUp, {
        props: { modelValue: true, "onEox:activity": onActivity },
        slots: { default: () => h("div", "Popup source") },
      });

      screen
        .getByText("Popup source")
        .element()
        .dispatchEvent(
          new CustomEvent("eox:activity", {
            detail: {
              element: "eox-stacinfo",
              action: "click:link",
              payload: { href: "https://example.com/item.json" },
            },
            bubbles: true,
            composed: true,
          }),
        );

      expect(onActivity.mock.calls[0][0].detail.payload).toEqual({
        href: "https://example.com/item.json",
        context: "primary",
        indicator: "NO2",
      });
    } finally {
      indicator.value = "";
    }
  });

  test("enriches teleported child eox-* activity with compare context when context prop is compare", async () => {
    compareIndicator.value = "SO2";
    comparePoi.value = "DE2";
    try {
      const onActivity = vi.fn();
      const { screen } = await mountComponent(PopUp, {
        props: {
          modelValue: true,
          context: "compare",
          "onEox:activity": onActivity,
        },
        slots: { default: () => h("div", "Compare popup source") },
      });

      screen
        .getByText("Compare popup source")
        .element()
        .dispatchEvent(
          new CustomEvent("eox:activity", {
            detail: {
              element: "eox-itemfilter",
              action: "search",
              payload: { query: "sulfur", resultsCount: 3 },
            },
            bubbles: true,
            composed: true,
          }),
        );

      expect(onActivity.mock.calls[0][0].detail.payload).toEqual({
        query: "sulfur",
        resultsCount: 3,
        context: "compare",
        indicator: "SO2",
        poi: "DE2",
      });
    } finally {
      compareIndicator.value = "";
      comparePoi.value = "";
    }
  });
});
