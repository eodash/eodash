import {
  mdiCalendarMonthOutline,
  mdiChartAreaspline,
  mdiLayersOutline,
  mdiTextBoxOutline,
  mdiTimelineClockOutline,
  mdiTuneVariant,
  mdiViewGridOutline,
} from "@mdi/js";

/**
 * Whether a widget is a persistent top toolbar (`EodashTools`).
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget | null | undefined} w
 * @returns {boolean}
 */
export const isToolsWidget = (w) =>
  w?.widgetName === "EodashTools" ||
  String(w?.id ?? "")
    .toLowerCase()
    .includes("tools");

/**
 * Whether a widget is the date picker (`EodashDatePicker`), docked at the bottom on mobile.
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget | null | undefined} w
 * @returns {boolean}
 */
export const isDatePickerWidget = (w) => w?.widgetName === "EodashDatePicker";

/**
 * Whether a widget belongs to the comparison (second) indicator/map.
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget | null | undefined} w
 * @returns {boolean}
 */
export const isCompareWidget = (w) => {
  const props = w?.props;
  const nestedProps = /** @type {Record<string, unknown> | undefined} */ (
    props?.properties
  );
  const filterCfg = /** @type {Record<string, unknown> | undefined} */ (
    props?.itemFilterConfig
  );
  return Boolean(
    props?.enableCompare ||
    props?.map === "second" ||
    filterCfg?.enableCompare ||
    nestedProps?.enableCompare ||
    nestedProps?.map === "second" ||
    String(w?.id ?? "")
      .toLowerCase()
      .includes("compare"),
  );
};

/**
 * Resolve subtle tab icon for known internal widgets on mobile navigation.
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget | null | undefined} w
 * @returns {string}
 */
export const getTabIcon = (w) => {
  switch (w?.widgetName) {
    case "EodashLayerControl":
      return mdiLayersOutline;
    case "EodashStacInfo":
      return mdiTextBoxOutline;
    case "EodashProcess":
      return mdiTuneVariant;
    case "EodashItemCatalog":
      return mdiViewGridOutline;
    case "EodashTimeSlider":
      return mdiTimelineClockOutline;
    case "EodashDatePicker":
      return mdiCalendarMonthOutline;
    case "EodashChart":
      return mdiChartAreaspline;
    default:
      return "";
  }
};

/**
 * Disambiguated accessible title for mobile sheet headers and tab ARIA labels
 * when primary and comparison widgets share the same title (e.g. "Processes").
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget} w
 * @param {boolean} hasCompareWidgets
 * @returns {string}
 */
export const getMobileSheetTitle = (w, hasCompareWidgets) => {
  const title = w?.title ?? "";
  if (hasCompareWidgets && !title.toLowerCase().includes("compar")) {
    return `${title} (${isCompareWidget(w) ? "2" : "1"})`;
  }
  return title;
};

/**
 * Compact visible tab pill label on mobile; strips redundant "Comparison " /
 * "Compare " prefixes when the numeric compare badge (1 / 2) is already shown.
 *
 * @param {import("@/composables/DefineWidgets").DefinedWidget} w
 * @param {boolean} hasCompareWidgets
 * @returns {string}
 */
export const getMobileTabLabel = (w, hasCompareWidgets) => {
  const title = w?.title ?? "";
  if (hasCompareWidgets) {
    const stripped = title.replace(/^compar(?:ison|e)\s+/i, "").trim();
    if (stripped) return stripped;
  }
  return title;
};
