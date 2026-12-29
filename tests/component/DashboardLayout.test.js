import { afterAll, beforeEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import DashboardLayout from "@/components/DashboardLayout.vue";
import { mockEodash, mockTemplate, mountComponent } from "../support/mount";

describe("DashboardLayout", () => {
  const template = mockTemplate();

  beforeEach(async () => {
    await page.viewport(1440, 900);
  });

  afterAll(async () => {
    await page.viewport(1440, 900);
  });

  // Awaited so a render-time throw fails the test, not an unhandled rejection.
  const mount = (tpl = template) =>
    mountComponent(DashboardLayout, {
      eodash: mockEodash({ template: tpl }),
      stubs: { transition: false },
    });

  test("renders the eox-layout container inside v-main", async () => {
    await mount();

    await expect.poll(() => document.querySelector("main")).toBeTruthy();
    await expect.poll(() => document.querySelector("eox-layout")).toBeTruthy();
  });

  test("renders the background widget", async () => {
    await mount();

    await expect.poll(() => document.querySelector("#bg-widget")).toBeTruthy();
  });

  test("places each configured widget at its grid position", async () => {
    await mount();

    for (const { layout } of template.widgets) {
      await expect
        .poll(() =>
          document.querySelector(
            `eox-layout-item[x="${layout.x}"][y="${layout.y}"][w="${layout.w}"][h="${layout.h}"]`,
          ),
        )
        .toBeTruthy();
    }
  });

  test("preserves background and foreground widgets across desktop <-> mobile resize without unmounting", async () => {
    await mount();

    await expect.poll(() => document.querySelector("#bg-widget")).toBeTruthy();
    await expect
      .poll(() => document.querySelector(".widget-alpha"))
      .toBeTruthy();
    const bgBefore = document.querySelector("#bg-widget");
    const alphaBefore = document.querySelector(".widget-alpha");

    await page.viewport(390, 844);
    await expect
      .poll(() => document.querySelector(".mobile-tabs"))
      .toBeTruthy();
    expect(document.querySelector("#bg-widget")).toBe(bgBefore);
    expect(document.querySelector(".widget-alpha")).toBe(alphaBefore);
    // Mobile launches without any active/blocking panel.
    expect(document.querySelector(".mobile-tabs .v-btn.active")).toBeNull();

    await page.viewport(1440, 900);
    await expect.poll(() => document.querySelector(".mobile-tabs")).toBeNull();
    expect(document.querySelector("#bg-widget")).toBe(bgBefore);
    expect(document.querySelector(".widget-alpha")).toBe(alphaBefore);
  });

  test("pins Tools bars at top on mobile (stacking CompareTools) and opens/closes titled sheet panels", async () => {
    await page.viewport(390, 844);
    const base = mockTemplate();
    const compareMobileTpl = {
      ...base,
      widgets: [
        {
          ...base.widgets[0],
          id: "Tools",
          title: "Tools",
        },
        {
          ...base.widgets[0],
          id: "CompareTools",
          title: "Tools",
        },
        {
          ...base.widgets[0],
          id: "Process",
          title: "Processes",
        },
        {
          ...base.widgets[1],
          id: "CompareMapProcess",
          title: "Processes",
        },
      ],
    };

    const { screen } = await mount(compareMobileTpl);

    // Tools and CompareTools are pinned at the top and excluded from bottom tabs.
    await expect
      .poll(() => document.querySelectorAll(".mobile-tools-panel").length)
      .toBe(2);
    expect(
      document
        .querySelector("#CompareTools")
        ?.classList.contains("is-secondary-tools"),
    ).toBe(true);

    const tabs = () => [...document.querySelectorAll(".mobile-tabs .v-btn")];
    await expect.poll(() => tabs().length).toBe(2);
    expect(
      tabs().map((el) =>
        el.querySelector(".mobile-tab-compare-tag")?.textContent?.trim(),
      ),
    ).toEqual(["1", "2"]);

    // Open primary Processes sheet via tab click.
    await screen
      .getByRole("navigation")
      .getByLabelText("Processes (1)")
      .click();
    await expect
      .poll(
        () =>
          document.querySelector("#Process .mobile-sheet-title")?.textContent,
      )
      .toBe("Processes (1)");

    // Close via sheet header close button.
    const closeBtn = /** @type {HTMLButtonElement | null} */ (
      document.querySelector('#Process button[aria-label="Close panel"]')
    );
    expect(closeBtn).toBeTruthy();
    closeBtn?.click();
    await expect
      .poll(() => document.querySelector(".mobile-tabs .v-btn.active"))
      .toBeNull();
  });
});
