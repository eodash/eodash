import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  THEME_STORAGE_KEY,
  colorToRgbTuple,
  initThemeMode,
  resolveInitialDarkMode,
  resolveThemeColors,
  setDarkMode,
  syncThemeToDOM,
  useThemeMode,
} from "@/composables/theme";

describe("theme composable", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.localStorage.clear();
    document.body.classList.remove("dark", "light");
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.style.cssText = "";
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  test("colorToRgbTuple converts hex and rgb strings", () => {
    expect(colorToRgbTuple("#ffff")).toBe("255, 255, 255");
    expect(colorToRgbTuple("#002742")).toBe("0, 39, 66");
    expect(colorToRgbTuple("#9ecaff")).toBe("158, 202, 255");
    expect(colorToRgbTuple("rgb(18, 19, 22)")).toBe("18, 19, 22");
  });

  test("resolveInitialDarkMode respects prefers-color-scheme: dark when no config or storage is set", () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === "(prefers-color-scheme: dark)",
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    expect(resolveInitialDarkMode(undefined)).toBe(true);
    expect(resolveInitialDarkMode("auto")).toBe(true);
    expect(resolveInitialDarkMode("system")).toBe(true);
  });

  test("resolveInitialDarkMode respects explicit brand.theme.dark boolean over OS preference", () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: true,
      media: "(prefers-color-scheme: dark)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    expect(resolveInitialDarkMode(false)).toBe(false);
    expect(resolveInitialDarkMode(true)).toBe(true);
  });

  test("resolveInitialDarkMode prioritizes localStorage over config and OS preference", () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      media: "(prefers-color-scheme: dark)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(resolveInitialDarkMode(false)).toBe(true);

    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(resolveInitialDarkMode(true)).toBe(false);
  });

  test("resolveThemeColors adapts baseConfig light defaults in dark mode and preserves custom dark colors", () => {
    const baseLike = {
      colors: {
        primary: "#002742",
        secondary: "#0071C2",
        surface: "#ffff",
      },
    };

    const light = resolveThemeColors(baseLike, false);
    expect(light.surface).toBe("#ffffff");
    expect(light.primary).toBe("#002742");

    const dark = resolveThemeColors(baseLike, true);
    expect(dark.surface).toBe("#121316");
    expect(dark.primary).toBe("#9ecaff");
    expect(dark.secondary).toBe("#9acee4");

    const explicitDark = resolveThemeColors(
      {
        dark: true,
        colors: { primary: "#80cbc4", surface: "#101418" },
      },
      true,
    );
    expect(explicitDark.primary).toBe("#80cbc4");
    expect(explicitDark.surface).toBe("#101418");

    const withDarkColors = resolveThemeColors(
      {
        colors: { primary: "#002742", surface: "#ffff" },
        darkColors: { primary: "#ffab91" },
      },
      true,
    );
    expect(withDarkColors.primary).toBe("#ffab91");
    expect(withDarkColors.surface).toBe("#121316");
  });

  test("syncThemeToDOM sets body class, colorScheme, and eox/vuetify CSS variables", () => {
    syncThemeToDOM(
      {
        primary: "#9ecaff",
        "on-primary": "#003258",
        surface: "#121316",
        "on-surface": "#e2e2e7",
      },
      true,
    );

    expect(document.body.classList.contains("dark")).toBe(true);
    expect(document.body.classList.contains("light")).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(
      document.documentElement.style.getPropertyValue(
        "--eox-theme-dark-surface",
      ),
    ).toBe("18, 19, 22");
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe(
      "rgb(158, 202, 255)",
    );
  });

  test("initThemeMode and toggleTheme update Vuetify theme and persist to localStorage", () => {
    const fakeVuetifyTheme = {
      themes: {
        value: {
          dashboardTheme: {
            dark: false,
            colors: {},
          },
        },
      },
    };

    initThemeMode(
      {
        dark: false,
        colors: { primary: "#002742", secondary: "#0071C2", surface: "#ffff" },
      },
      /** @type {any} */ (fakeVuetifyTheme),
    );

    const { isDark, toggleTheme } = useThemeMode();
    expect(isDark.value).toBe(false);
    expect(document.body.classList.contains("light")).toBe(true);

    toggleTheme();
    expect(isDark.value).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(fakeVuetifyTheme.themes.value.dashboardTheme.dark).toBe(true);
    expect(fakeVuetifyTheme.themes.value.dashboardTheme.colors.surface).toBe(
      "#121316",
    );
    expect(document.body.classList.contains("dark")).toBe(true);

    // Reset to light
    setDarkMode(false, { persist: true });
    expect(isDark.value).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });
});
