import { beforeEach, describe, expect, test } from "vitest";
import ThemeToggle from "@/components/ThemeToggle.vue";
import EodashTools from "^/EodashTools.vue";
import { THEME_STORAGE_KEY, setDarkMode } from "@/composables/theme";
import { mountComponent } from "../support/mount";

describe("ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setDarkMode(false);
  });

  test("toggles between light and dark mode and persists to localStorage", async () => {
    const { screen } = await mountComponent(ThemeToggle);

    const btn = screen.getByTestId("theme-toggle");
    await expect.element(btn).toBeVisible();
    await expect
      .element(btn)
      .toHaveAttribute("aria-label", "Switch to dark mode");

    await btn.click();

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.body.classList.contains("dark")).toBe(true);
    await expect
      .element(btn)
      .toHaveAttribute("aria-label", "Switch to light mode");

    await btn.click();

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.body.classList.contains("light")).toBe(true);
  });

  test("is rendered inside EodashTools by default", async () => {
    const { screen } = await mountComponent(EodashTools);
    await expect.element(screen.getByTestId("theme-toggle")).toBeVisible();
  });

  test("can be hidden in EodashTools via showThemeToggle prop", async () => {
    await mountComponent(EodashTools, { props: { showThemeToggle: false } });
    expect(document.querySelector('[data-testid="theme-toggle"]')).toBeNull();
  });
});
