import { readonly, ref } from "vue";
import { useTheme } from "vuetify";

export const THEME_STORAGE_KEY = "eodash-theme";

export const DEFAULT_LIGHT_COLORS = {
  background: "#fdfcff",
  surface: "#ffffff",
  "surface-bright": "#faf9fc",
  "surface-light": "#e7e8ec",
  "surface-variant": "#dfe2eb",
  "on-surface-variant": "#43474e",
  primary: "#002742",
  "on-primary": "#ffffff",
  secondary: "#0071C2",
  "on-secondary": "#ffffff",
  "on-surface": "#1a1c1f",
  "on-background": "#000000",
  error: "#ba1a1a",
  "on-error": "#ffffff",
  info: "#2196F3",
  "on-info": "#ffffff",
  success: "#4CAF50",
  "on-success": "#ffffff",
  warning: "#FB8C00",
  "on-warning": "#ffffff",
};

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

// Base light defaults from templates/baseConfig.js that should automatically
// adapt to dark defaults when switching to dark mode unless overridden.
const BASE_LIGHT_DEFAULTS = {
  primary: "#002742",
  secondary: "#0071c2",
  surface: "#ffffff",
};

const _isDark = ref(false);
/** @type {import("vue").Ref<Record<string, any>>} */
const _brandTheme = ref({});
/** @type {import("vuetify").ThemeInstance | null} */
let _vuetifyTheme = null;
let _mediaQuery = null;
/** @type {((e: MediaQueryListEvent) => void) | null} */
let _mediaListener = null;

/**
 * Convert a CSS hex or rgb(a) color string to an `"R, G, B"` tuple string
 * suitable for Vuetify and `@eox/ui` CSS variables.
 *
 * @param {string} color
 * @returns {string | null}
 */
export function colorToRgbTuple(color) {
  if (typeof color !== "string") return null;
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      if ([r, g, b].some(Number.isNaN)) return null;
      return `${r}, ${g}, ${b}`;
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if ([r, g, b].some(Number.isNaN)) return null;
      return `${r}, ${g}, ${b}`;
    }
    return null;
  }
  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i,
  );
  if (rgbMatch) {
    return `${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}`;
  }
  return null;
}

/**
 * Normalize shorthand 4-digit hex (e.g. `#ffff` from baseConfig) to 6-digit hex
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
 * Resolve initial dark mode state according to priority:
 * 1. Explicit user preference in localStorage
 * 2. Explicit boolean `brand.theme.dark` config
 * 3. OS `prefers-color-scheme: dark`
 *
 * @param {boolean | "auto" | "system" | undefined} brandThemeDark
 * @returns {boolean}
 */
export function resolveInitialDarkMode(brandThemeDark) {
  const stored = getStoredThemePreference();
  if (stored === "dark") return true;
  if (stored === "light") return false;

  if (typeof brandThemeDark === "boolean") {
    return brandThemeDark;
  }

  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return false;
}

/**
 * Build resolved Vuetify colors for light or dark mode based on brand theme config.
 *
 * @param {Record<string, any>} brandTheme
 * @param {boolean} dark
 * @returns {Record<string, string>}
 */
export function resolveThemeColors(brandTheme = {}, dark = false) {
  const configuredColors = brandTheme?.colors ?? {};
  const configuredDarkColors = brandTheme?.darkColors ?? {};

  if (!dark) {
    /** @type {Record<string, string>} */
    const normalized = { ...DEFAULT_LIGHT_COLORS };
    for (const [key, value] of Object.entries(configuredColors)) {
      if (typeof value === "string") {
        // Convert 4-digit #ffff -> #ffffff so Vuetify & RGB helpers always get valid 6-digit hex
        normalized[key] = /^#[0-9a-f]{4}$/i.test(value.trim())
          ? normalizeHex(value)
          : value;
      }
    }
    return normalized;
  }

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
      // Respect explicit dark config colors, except baseConfig's default white surface
      if (key === "surface" && norm === "#ffffff") continue;
      darkColors[key] = value;
    } else if (!baseDefault || norm !== baseDefault) {
      // Keep custom brand colors that differ from baseConfig's light defaults,
      // except white surface which would break dark mode contrast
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
 * Synchronize active Vuetify theme colors and dark/light classes with
 * `@eox/ui`, BeerCSS, EOxElements, and `eo-dash` web component host.
 *
 * @param {Record<string, string>} colors
 * @param {boolean} dark
 */
export function syncThemeToDOM(colors, dark) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const body = document.body;

  if (body) {
    body.classList.toggle("dark", dark);
    body.classList.toggle("light", !dark);
  }
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
  root.style.colorScheme = dark ? "dark" : "light";

  const eoDashHost = document.querySelector("eo-dash");
  if (eoDashHost instanceof HTMLElement) {
    eoDashHost.classList.toggle("dark", dark);
    eoDashHost.classList.toggle("light", !dark);
    eoDashHost.style.colorScheme = dark ? "dark" : "light";
  }

  const modePrefix = dark ? "--eox-theme-dark-" : "--eox-theme-light-";
  const targets = [root];
  if (eoDashHost instanceof HTMLElement) {
    targets.push(eoDashHost);
  }

  for (const [key, hexOrRgb] of Object.entries(colors)) {
    const rgbTuple = colorToRgbTuple(hexOrRgb);
    if (!rgbTuple) continue;

    for (const target of targets) {
      target.style.setProperty(`${modePrefix}${key}`, rgbTuple);
      target.style.setProperty(`--${key}`, `rgb(${rgbTuple})`);
    }
  }
}

/**
 * Apply dark or light mode to Vuetify and the DOM.
 *
 * @param {boolean} dark
 * @param {{ persist?: boolean }} [options]
 */
export function setDarkMode(dark, options = {}) {
  _isDark.value = dark;
  if (options.persist) {
    setStoredThemePreference(dark ? "dark" : "light");
  }

  const resolvedColors = resolveThemeColors(_brandTheme.value, dark);

  if (_vuetifyTheme?.themes?.value?.dashboardTheme) {
    _vuetifyTheme.themes.value.dashboardTheme.dark = dark;
    _vuetifyTheme.themes.value.dashboardTheme.colors = {
      ..._vuetifyTheme.themes.value.dashboardTheme.colors,
      ...resolvedColors,
    };
  }

  // TODO: Future: switch to dark vector-tile EOX terrain basemap when available
  syncThemeToDOM(resolvedColors, dark);
}

/**
 * Initialize theme synchronization for the dashboard and attach OS preference listener.
 *
 * @param {import("@/types").Eodash["brand"]["theme"]} [themeDefinition={}]
 * @param {import("vuetify").ThemeInstance} [vuetifyTheme]
 */
export function initThemeMode(themeDefinition = {}, vuetifyTheme) {
  _vuetifyTheme = vuetifyTheme ?? useTheme();
  _brandTheme.value = { ...(themeDefinition ?? {}) };

  const initialDark = resolveInitialDarkMode(themeDefinition?.dark);
  setDarkMode(initialDark, { persist: false });

  // Listen for OS color-scheme changes when neither localStorage nor forced boolean config overrides it
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    !_mediaListener
  ) {
    _mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    _mediaListener = (event) => {
      if (getStoredThemePreference() !== null) return;
      if (typeof _brandTheme.value?.dark === "boolean") return;
      setDarkMode(event.matches, { persist: false });
    };
    _mediaQuery.addEventListener?.("change", _mediaListener);
  }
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
    toggleTheme,
    setDarkMode,
  };
}
