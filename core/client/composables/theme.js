import { readonly, ref } from "vue";
import { useTheme } from "vuetify";

export const THEME_STORAGE_KEY = "eodash-theme";

export const DEFAULT_DARK_COLORS = {
  background: "#1a1c1e",
  surface: "#121316",
  "surface-bright": "#38393c",
  "surface-light": "#37393d",
  "surface-variant": "#43474e",
  "on-surface-variant": "#c3c7cf",
  primary: "#9ecaff",
  "on-primary": "#003258",
  secondary: "#9acee4",
  "on-secondary": "#003544",
  "on-surface": "#e2e2e7",
  "on-background": "#ffffff",
  error: "#ffb4ab",
  "on-error": "#690005",
  info: "#9ecaff",
  "on-info": "#003258",
  success: "#81c784",
  "on-success": "#00390f",
  warning: "#ffb74d",
  "on-warning": "#4a2800",
};

// Base light defaults from templates/baseConfig.js that should adapt to dark
// defaults when switching to dark mode unless explicitly overridden.
const BASE_LIGHT_DEFAULTS = {
  primary: "#002742",
  secondary: "#0071c2",
  surface: "#ffffff",
};

const _isDark = ref(false);
/** @type {import("vue").Ref<"light" | "dark" | "system">} */
const _themePreference = ref("system");
/** @type {import("vue").Ref<Record<string, any>>} */
const _brandTheme = ref({});
/** @type {import("vuetify").ThemeInstance | null} */
let _vuetifyTheme = null;
let _mediaQuery = null;
/** @type {((e: MediaQueryListEvent) => void) | null} */
let _mediaListener = null;
/** @type {MutationObserver | null} */
let _hostObserver = null;

/**
 * Normalize shorthand 3/4-digit hex (e.g. `#ffff` from baseConfig) to 6-digit hex
 * for consistent comparison.
 *
 * @param {string} color
 * @returns {string}
 */
function normalizeHex(color) {
  if (typeof color !== "string") return "";
  const lower = color.trim().toLowerCase();
  if (/^#[0-9a-f]{3,4}$/.test(lower)) {
    return `#${lower[1]}${lower[1]}${lower[2]}${lower[2]}${lower[3]}${lower[3]}`;
  }
  return lower;
}

/**
 * Safely read persisted user theme preference from localStorage.
 *
 * @returns {"dark" | "light" | null}
 */
export function getStoredThemePreference() {
  try {
    const stored = window.localStorage?.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return null;
}

/**
 * Safely persist user theme preference to localStorage.
 *
 * @param {"dark" | "light"} mode
 */
export function setStoredThemePreference(mode) {
  try {
    window.localStorage?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

/**
 * Remove persisted user theme preference from localStorage so host/system preference applies.
 */
export function clearStoredThemePreference() {
  try {
    window.localStorage?.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

/**
 * Detect dark mode from the host environment (read-only).
 * Supports `<eo-dash class="dark" | data-theme="dark" | theme="dark">`
 * and host pages like VitePress (`<html class="dark">`).
 *
 * @returns {boolean}
 */
export function detectHostDarkMode() {
  if (typeof document === "undefined") return false;

  const eoDashHost = document.querySelector("eo-dash");
  if (eoDashHost instanceof HTMLElement) {
    if (
      eoDashHost.classList.contains("dark") ||
      eoDashHost.getAttribute("data-theme") === "dark" ||
      eoDashHost.getAttribute("theme") === "dark"
    ) {
      return true;
    }
    if (
      eoDashHost.classList.contains("light") ||
      eoDashHost.getAttribute("data-theme") === "light" ||
      eoDashHost.getAttribute("theme") === "light"
    ) {
      return false;
    }
  }

  const root = document.documentElement;
  if (
    root.classList.contains("dark") ||
    root.getAttribute("data-theme") === "dark"
  ) {
    return true;
  }
  return false;
}

/**
 * Resolve initial dark mode state according to priority:
 * 1. Explicit boolean `brand.theme.dark` config (forces light or dark, prevents stale localStorage lock-in)
 * 2. Explicit user preference in localStorage
 * 3. Host page / `<eo-dash>` dark class or attribute (e.g. VitePress `<html class="dark">`)
 * 4. OS `prefers-color-scheme: dark` when `brand.theme.dark` is `"auto"` or `"system"`
 * 5. Default `false` (light)
 *
 * @param {boolean | "auto" | "system" | undefined} brandThemeDark
 * @returns {boolean}
 */
export function resolveInitialDarkMode(brandThemeDark) {
  if (typeof brandThemeDark === "boolean") {
    return brandThemeDark;
  }

  const stored = getStoredThemePreference();
  if (stored === "dark") return true;
  if (stored === "light") return false;

  if (detectHostDarkMode()) {
    return true;
  }

  if (
    (brandThemeDark === "auto" || brandThemeDark === "system") &&
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return false;
}

/**
 * Build resolved Vuetify colors for dark mode based on brand theme config,
 * preserving custom brand colors unless overridden by `darkColors`.
 *
 * @param {Record<string, any>} brandTheme
 * @returns {Record<string, string>}
 */
export function resolveDarkColors(brandTheme = {}) {
  const configuredColors = brandTheme?.colors ?? {};
  const configuredDarkColors = brandTheme?.darkColors ?? {};

  /** @type {Record<string, string>} */
  const darkColors = { ...DEFAULT_DARK_COLORS };
  const isExplicitDarkConfig = brandTheme?.dark === true;

  for (const [key, value] of Object.entries(configuredColors)) {
    if (typeof value !== "string") continue;
    const norm = normalizeHex(value);
    const baseDefault =
      BASE_LIGHT_DEFAULTS[
        /** @type {keyof typeof BASE_LIGHT_DEFAULTS} */ (key)
      ];

    if (isExplicitDarkConfig) {
      if (key === "surface" && norm === "#ffffff") continue;
      darkColors[key] = value;
    } else if (!baseDefault || norm !== baseDefault) {
      if (key === "surface" && norm === "#ffffff") continue;
      darkColors[key] = value;
    }
  }

  for (const [key, value] of Object.entries(configuredDarkColors)) {
    if (typeof value === "string") {
      darkColors[key] = value;
    }
  }

  return darkColors;
}

/**
 * Scope dark/light classes and colorScheme strictly to eodash containers
 * (`eo-dash`, `.v-application`, `.v-overlay-container`).
 * Never mutates `document.documentElement` (`<html>`) or `document.body`.
 *
 * @param {boolean} dark
 */
export function syncThemeToScopedDOM(dark) {
  if (typeof document === "undefined") return;

  const targets = [
    ...document.querySelectorAll("eo-dash"),
    ...document.querySelectorAll(".v-application"),
    ...document.querySelectorAll(".v-overlay-container"),
  ];

  for (const el of targets) {
    if (!(el instanceof HTMLElement)) continue;
    el.classList.toggle("dark", dark);
    el.classList.toggle("light", !dark);
    el.style.colorScheme = dark ? "dark" : "light";
  }
}

/**
 * Apply dark or light mode using Vuetify's theme switcher and scoped DOM classes.
 *
 * @param {boolean} dark
 * @param {{ persist?: boolean }} [options]
 */
export function setDarkMode(dark, options = {}) {
  _isDark.value = dark;
  if (options.persist) {
    _themePreference.value = dark ? "dark" : "light";
    setStoredThemePreference(dark ? "dark" : "light");
  }

  const targetThemeName = dark ? "dashboardDarkTheme" : "dashboardTheme";
  if (typeof _vuetifyTheme?.change === "function") {
    if (_vuetifyTheme.themes?.value?.[targetThemeName]) {
      _vuetifyTheme.change(targetThemeName);
    } else if (_vuetifyTheme.themes?.value?.dashboardTheme) {
      _vuetifyTheme.themes.value.dashboardTheme.dark = dark;
    }
  }

  // TODO: Future: switch to dark vector-tile EOX terrain basemap when available
  syncThemeToScopedDOM(dark);
}

/**
 * Initialize theme synchronization for the dashboard and attach read-only
 * host/OS preference observers.
 *
 * @param {import("@/types").Eodash["brand"]["theme"]} [themeDefinition={}]
 * @param {import("vuetify").ThemeInstance} [vuetifyTheme]
 */
export function initThemeMode(themeDefinition = {}, vuetifyTheme) {
  _vuetifyTheme = vuetifyTheme ?? useTheme();
  _brandTheme.value = { ...(themeDefinition ?? {}) };

  if (_vuetifyTheme?.themes?.value?.dashboardDarkTheme) {
    _vuetifyTheme.themes.value.dashboardDarkTheme.dark = true;
    _vuetifyTheme.themes.value.dashboardDarkTheme.colors = {
      ..._vuetifyTheme.themes.value.dashboardDarkTheme.colors,
      ...resolveDarkColors(_brandTheme.value),
    };
    if (_brandTheme.value?.variables) {
      _vuetifyTheme.themes.value.dashboardDarkTheme.variables = {
        ..._vuetifyTheme.themes.value.dashboardDarkTheme.variables,
        ..._brandTheme.value.variables,
      };
    }
  }

  _themePreference.value = getStoredThemePreference() ?? "system";
  const initialDark = resolveInitialDarkMode(themeDefinition?.dark);
  setDarkMode(initialDark, { persist: false });

  // Read-only observer for host dark mode (e.g. VitePress <html class="dark"> or <eo-dash class="dark">)
  if (
    typeof MutationObserver !== "undefined" &&
    typeof document !== "undefined"
  ) {
    _hostObserver?.disconnect();
    _hostObserver = new MutationObserver(() => {
      if (getStoredThemePreference() !== null) return;
      if (typeof _brandTheme.value?.dark === "boolean") return;
      setDarkMode(detectHostDarkMode(), { persist: false });
    });
    _hostObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const eoDashHost = document.querySelector("eo-dash");
    if (eoDashHost) {
      _hostObserver.observe(eoDashHost, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "theme"],
      });
    }
  }

  // Listen for OS color-scheme changes when configured as "auto" / "system"
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    !_mediaListener
  ) {
    _mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    _mediaListener = (event) => {
      if (getStoredThemePreference() !== null) return;
      if (
        _brandTheme.value?.dark !== "auto" &&
        _brandTheme.value?.dark !== "system"
      ) {
        return;
      }
      setDarkMode(event.matches, { persist: false });
    };
    _mediaQuery.addEventListener?.("change", _mediaListener);
  }
}

/**
 * Set user theme preference (`"light"`, `"dark"`, or `"system"` for auto/host).
 *
 * @param {"light" | "dark" | "system"} preference
 */
export function setThemePreference(preference) {
  _themePreference.value = preference;
  if (preference === "system") {
    clearStoredThemePreference();
    setDarkMode(resolveInitialDarkMode(_brandTheme.value?.dark), {
      persist: false,
    });
    return;
  }
  setDarkMode(preference === "dark", { persist: true });
}

/**
 * Composable for reading and toggling Dark Mode across components and widgets.
 */
export function useThemeMode() {
  const toggleTheme = () => {
    setDarkMode(!_isDark.value, { persist: true });
  };

  return {
    isDark: readonly(_isDark),
    themePreference: readonly(_themePreference),
    toggleTheme,
    setDarkMode,
    setThemePreference,
  };
}
