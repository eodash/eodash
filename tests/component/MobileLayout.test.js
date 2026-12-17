import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import MobileLayout from "@/components/MobileLayout.vue";
import { mockEodash, mockTemplate, mountComponent } from "../support/mount";

describe("MobileLayout", () => {
  const template = mockTemplate();

  beforeEach(async () => {
    // Rest of the suite runs at the large-laptop default; mobile layout needs a phone viewport.
    await page.viewport(390, 844);
  });

  afterAll(async () => {
    await page.viewport(1440, 900);
  });

  const mount = (tpl = template) =>
    mountComponent(MobileLayout, { eodash: mockEodash({ template: tpl }) });

  test("renders the main container and background widget", async () => {
    await mount();

    await expect.poll(() => document.querySelector("main")).toBeTruthy();
    await expect.poll(() => document.querySelector("#bg-widget")).toBeTruthy();
  });

  test("launches with no blocking overlay visible over the map", async () => {
    await mount();

    await expect
      .poll(() => document.querySelector(".tabs .v-btn.active"))
      .toBeFalsy();
    const overlay = /** @type {HTMLElement | null} */ (
      document.querySelector("#overlay")
    );
    expect(overlay && getComputedStyle(overlay).display).toBe("none");
  });

  test("renders a tab per configured widget", async () => {
    const { screen } = await mount();
    const nav = screen.getByRole("navigation");

    for (const { title } of template.widgets) {
      await expect.element(nav.getByText(title)).toBeInTheDocument();
    }
  });

  test("toggles a widget's tab (and scrollable overlay) active on tab click", async () => {
    const { screen } = await mount();
    const tab = screen
      .getByRole("navigation")
      .getByText(template.widgets[0].title);

    // activeIdx starts at -1 -> no active tab, no visible overlay.
    await expect
      .poll(() => document.querySelector(".tabs .v-btn.active"))
      .toBeFalsy();

    await tab.click();
    await expect
      .poll(() => document.querySelector(".tabs .v-btn.active"))
      .toBeTruthy();

    const body = document.querySelector("#overlay .component-container");
    expect(body).toBeTruthy();
    expect(getComputedStyle(/** @type {Element} */ (body)).overflowY).toBe(
      "auto",
    );

    // Clicking the active tab again collapses it (activeIdx -> -1).
    await tab.click();
    await expect
      .poll(() => document.querySelector(".tabs .v-btn.active"))
      .toBeFalsy();
  });

  test("handles 6 widgets cleanly with horizontal scroll on .tabs", async () => {
    const base = mockTemplate();
    const manyWidgetsTemplate = {
      ...base,
      widgets: Array.from({ length: 6 }, (_, i) => ({
        ...base.widgets[0],
        id: `w-${i}`,
        title: `Panel ${i + 1}`,
      })),
    };
    await mount(manyWidgetsTemplate);

    await expect
      .poll(() => document.querySelectorAll(".tabs .v-btn").length)
      .toBe(6);
    const tabs = /** @type {HTMLElement} */ (document.querySelector(".tabs"));
    expect(getComputedStyle(tabs).overflowX).toBe("auto");
    expect(tabs.getBoundingClientRect().width).toBeLessThanOrEqual(390);
  });
});
