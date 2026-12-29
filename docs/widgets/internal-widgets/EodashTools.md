# EodashTools

A compact toolbar row. It renders a "Select indicator" button that opens a full-screen dialog containing an `EodashItemFilter`, and a configurable settings dropdown (`showSettingsMenu: true`) with a view mode switcher (falling back to the standalone `EodashLayoutSwitcher` icon when `showSettingsMenu: false`). Templates can optionally define a `description` string to display a short label below each mode. Both elements are individually toggleable. By default (`autoOpenModal: true`), the indicator selection dialog automatically opens once on initial startup when no indicator is active or specified in the URL. `itemFilterConfig` is forwarded verbatim as props to the embedded `EodashItemFilter`, so all filter customization is handled there.

## Example

Default toolbar with indicator selector and layout switcher:

```js
{
  id: "tools",
  title: "Tools",
  type: "internal",
  layout: { x: 0, y: 0, w: 12, h: 1 },
  widget: {
    name: "EodashTools",
    properties: {
      indicatorBtnText: "Select indicator",
      showIndicatorsBtn: true,
      showLayoutSwitcher: true,
      showSettingsMenu: true,
      autoOpenModal: true,
    },
  },
}
```

Toolbar with a customised filter passed through `itemFilterConfig`:

```js
widget: {
  name: "EodashTools",
  properties: {
    indicatorBtnText: "Add dataset",
    itemFilterConfig: {
      filtersTitle: "Datasets",
      filterProperties: [
        {
          keys: ["title", "description"],
          title: "Search",
          type: "text",
          expanded: true,
        },
      ],
    },
  },
}
```

## Settings Menu & View Mode Switcher

When `showSettingsMenu` is `true` (default) and multiple templates are configured, `EodashTools` renders a settings gear button that opens a "View mode" radio list for switching templates. Each template's `description` field (if set) is shown as a short subtitle below its name.

Set `showSettingsMenu: false` to fall back to the standalone `EodashLayoutSwitcher` icon button, or `showLayoutSwitcher: false` to hide the switcher from both the settings menu and the toolbar.

<!-- @widget-props -->

## See also

- [Internal widgets overview](/widgets/internal-widgets)
- [EodashItemFilter](/widgets/internal-widgets/EodashItemFilter) - the filter panel opened inside the dialog.
- [EodashLayoutSwitcher](/widgets/internal-widgets/EodashLayoutSwitcher) - the layout-toggle icon embedded in this widget.
