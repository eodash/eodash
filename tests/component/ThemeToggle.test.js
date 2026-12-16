import { beforeEach, describe, expect, test } from "vitest";
import ThemeToggle from "@/components/ThemeToggle.vue";
import EodashTools from "^/EodashTools.vue";
import { THEME_STORAGE_KEY, setDarkMode } from "@/composables/theme";
import { mountComponent } from "../support/mount";

describe("ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark", "light");
    document.body.classList.remove("dark", "light");
    setDarkMode(false);
  });

  test("toggles between light and dark mode, persists to localStorage, and does not mutate document.body", async () => {
    /** @type {CustomEvent[]} */
    const activities = [];
    const onActivity = (/** @type {Event} */ e) =>
      activities.push(/** @type {CustomEvent} */ (e));
    document.addEventListener("eox:activity", onActivity);

    try {
      const { screen } = await mountComponent(ThemeToggle);

      const btn = screen.getByTestId("theme-toggle");
      await expect.element(btn).toBeVisible();
      await expect
        .element(btn)
        .toHaveAttribute("aria-label", "Switch to dark mode");

      await btn.click();

      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
      expect(
        document.querySelector(".v-application")?.classList.contains("dark"),
      ).toBe(true);
      expect(document.body.classList.contains("dark")).toBe(false);
      expect(document.documentElement.classList.contains("dark")).toBe(false);
      expect(activities.at(-1)?.detail).toMatchObject({
        element: "eo-dash",
        action: "theme-change",
        payload: { theme: "dark", dark: true, previousTheme: "light" },
      });
      await expect
        .element(btn)
        .toHaveAttribute("aria-label", "Switch to light mode");

      await btn.click();

      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
      expect(
        document.querySelector(".v-application")?.classList.contains("light"),
      ).toBe(true);
      expect(document.body.classList.contains("light")).toBe(false);
    } finally {
      document.removeEventListener("eox:activity", onActivity);
    }
  });

  test("is rendered inside EodashTools settings menu by default", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
    });
    await screen.getByTestId("settings-menu-btn").click();
    await expect.element(screen.getByTestId("theme-toggle")).toBeVisible();
  });

  test("can be hidden in EodashTools via showThemeToggle prop", async () => {
    await mountComponent(EodashTools, {
      props: { showThemeToggle: false, autoOpenModal: false },
    });
    expect(document.querySelector('[data-testid="theme-toggle"]')).toBeNull();
  });
});
