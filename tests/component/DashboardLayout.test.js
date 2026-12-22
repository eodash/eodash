import { afterAll, describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import DashboardLayout from "@/components/DashboardLayout.vue";
import { mockEodash, mockTemplate, mountComponent } from "../support/mount";

describe("DashboardLayout", () => {
  const template = mockTemplate();

  // Awaited so a render-time throw fails the test, not an unhandled rejection.
  const mount = () =>
    mountComponent(DashboardLayout, { eodash: mockEodash({ template }) });

  test("renders the eox-layout container inside v-main", async () => {
    await mount();

    await expect.poll(() => document.querySelector("main")).toBeTruthy();
    await expect.poll(() => document.querySelector("eox-layout")).toBeTruthy();
  });

  test("renders the background widget", async () => {
    await mount();

    await expect.poll(() => document.querySelector("#bg-widget")).toBeTruthy();
  });

  afterAll(async () => {
    await page.viewport(1440, 900);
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

  test("aligns column track breakpoints with eox-layout content-box width (excluding 2*gap)", async () => {
    await mount();
    const layout = () => document.querySelector("eox-layout");

    // 1940px - 2 * 16px = 1908px < 1921px -> stays on medium (3-column sidebars)
    await page.viewport(1940, 900);
    await expect
      .poll(() => layout()?.classList.contains("dashboard-eox-layout--md"))
      .toBe(true);
    expect(layout()?.classList.contains("dashboard-eox-layout--lg")).toBe(false);

    // 1953px - 2 * 16px = 1921px >= 1921px -> switches to large (2-column sidebars)
    await page.viewport(1953, 900);
    await expect
      .poll(() => layout()?.classList.contains("dashboard-eox-layout--lg"))
      .toBe(true);
  });
});
