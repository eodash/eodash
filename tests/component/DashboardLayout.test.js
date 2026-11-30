import { beforeEach, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import DashboardLayout from "@/components/DashboardLayout.vue";
import { mockEodash, mockTemplate, mountComponent } from "../support/mount";

describe("DashboardLayout", () => {
  const template = mockTemplate();

  beforeEach(async () => {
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

  test("clamps sidebar column widths across narrow and ultrawide viewports", async () => {
    const base = mockTemplate();
    const sidebarTemplate = {
      ...base,
      widgets: [
        {
          ...base.widgets[0],
          id: "left-sidebar",
          layout: { x: 0, y: 0, w: "3/3/2", h: 12 },
        },
        {
          ...base.widgets[1],
          id: "tools-bar",
          layout: { x: 0, y: 0, w: "3/3/2", h: "auto" },
        },
      ],
    };
    await mount(sidebarTemplate);

    await page.viewport(1024, 768);
    await expect
      .poll(
        () =>
          document.querySelector("#left-sidebar")?.getBoundingClientRect()
            .width,
      )
      .toBeGreaterThanOrEqual(280);

    await page.viewport(2200, 1100);
    await expect
      .poll(
        () =>
          document.querySelector("#left-sidebar")?.getBoundingClientRect()
            .width,
      )
      .toBeLessThanOrEqual(400);
  });

  test("preserves background widget across desktop <-> mobile resize without unmounting", async () => {
    await mount();

    await expect.poll(() => document.querySelector("#bg-widget")).toBeTruthy();
    const bgBefore = document.querySelector("#bg-widget");

    await page.viewport(390, 844);
    await expect
      .poll(() => document.querySelector(".mobile-tabs"))
      .toBeTruthy();
    expect(document.querySelector("#bg-widget")).toBe(bgBefore);
    // Mobile launches without any active/blocking panel.
    expect(document.querySelector(".mobile-tabs a.active")).toBeNull();

    await page.viewport(1440, 900);
    await expect.poll(() => document.querySelector(".mobile-tabs")).toBeNull();
    expect(document.querySelector("#bg-widget")).toBe(bgBefore);
  });
});
