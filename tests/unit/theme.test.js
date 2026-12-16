import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  DEFAULT_DARK_COLORS,
  THEME_STORAGE_KEY,
  detectHostDarkMode,
  initThemeMode,
  resolveDarkColors,
  resolveInitialDarkMode,
  setDarkMode,
  syncThemeToScopedDOM,
} from "@/composables/theme";

describe("theme composable", () => {
  beforeEach(() => {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.removeAttribute("data-theme");
    document.body.classList.remove("dark", "light");
    document.body.innerHTML = "";
  });

  afterEach(() => {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.removeAttribute("data-theme");
    document.body.classList.remove("dark", "light");
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  test("resolveInitialDarkMode defaults to false when omitted and host is light", () => {
    expect(resolveInitialDarkMode(undefined)).toBe(false);
  });

  test("resolveInitialDarkMode respects explicit boolean brand.theme.dark", () => {
    expect(resolveInitialDarkMode(true)).toBe(true);
    expect(resolveInitialDarkMode(false)).toBe(false);
  });

  test("resolveInitialDarkMode adapts to host <html class='dark'> (e.g. VitePress)", () => {
    document.documentElement.classList.add("dark");
    expect(detectHostDarkMode()).toBe(true);
    expect(resolveInitialDarkMode(undefined)).toBe(true);
  });

  test("resolveInitialDarkMode adapts to <eo-dash class='dark'> or data-theme", () => {
    const eoDash = document.createElement("eo-dash");
    eoDash.setAttribute("data-theme", "dark");
    document.body.appendChild(eoDash);
    expect(detectHostDarkMode()).toBe(true);
    expect(resolveInitialDarkMode(undefined)).toBe(true);
  });

  test("resolveInitialDarkMode prioritizes explicit boolean brand.theme.dark over localStorage and host", () => {
    document.documentElement.classList.add("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(resolveInitialDarkMode(false)).toBe(false);

    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(resolveInitialDarkMode(true)).toBe(true);
  });

  test("resolveInitialDarkMode prioritizes localStorage over host when brand.theme.dark is not boolean", () => {
    document.documentElement.classList.add("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(resolveInitialDarkMode(undefined)).toBe(false);

    document.documentElement.classList.remove("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(resolveInitialDarkMode("auto")).toBe(true);
  });

  test("resolveInitialDarkMode follows prefers-color-scheme when 'auto' or 'system'", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        /** @type {MediaQueryList} */ ({
          matches: query === "(prefers-color-scheme: dark)",
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }),
    );

    expect(resolveInitialDarkMode("auto")).toBe(true);
    expect(resolveInitialDarkMode("system")).toBe(true);
  });

  test("resolveDarkColors preserves custom brand colors and applies darkColors", () => {
    const colors = resolveDarkColors({
      colors: {
        primary: "#ff5500",
        secondary: "#0071C2",
        surface: "#ffff",
      },
      darkColors: {
        primary: "#ffaa66",
      },
    });

    expect(colors.surface).toBe(DEFAULT_DARK_COLORS.surface);
    expect(colors.secondary).toBe(DEFAULT_DARK_COLORS.secondary);
    expect(colors.primary).toBe("#ffaa66");
  });

  test("syncThemeToScopedDOM never mutates documentElement or body", () => {
    const vApp = document.createElement("div");
    vApp.className = "v-application";
    document.body.appendChild(vApp);

    const eoDash = document.createElement("eo-dash");
    document.body.appendChild(eoDash);

    syncThemeToScopedDOM(true);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.body.classList.contains("dark")).toBe(false);
    expect(vApp.classList.contains("dark")).toBe(true);
    expect(eoDash.classList.contains("dark")).toBe(true);
  });

  test("setDarkMode switches Vuetify theme between dashboardTheme and dashboardDarkTheme", () => {
    const changeSpy = vi.fn();
    const mockTheme = /** @type {any} */ ({
      change: changeSpy,
      themes: {
        value: {
          dashboardTheme: { dark: false, colors: { primary: "#123456" } },
          dashboardDarkTheme: {
            dark: true,
            colors: { ...DEFAULT_DARK_COLORS },
          },
        },
      },
    });

    initThemeMode({ colors: { primary: "#123456" } }, mockTheme);
    expect(changeSpy).toHaveBeenCalledWith("dashboardTheme");

    setDarkMode(true, { persist: true });
    expect(changeSpy).toHaveBeenCalledWith("dashboardDarkTheme");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    // Light theme config is untouched
    expect(mockTheme.themes.value.dashboardTheme.colors.primary).toBe(
      "#123456",
    );
  });
});
