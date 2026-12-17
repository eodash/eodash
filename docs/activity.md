# User activity events

Eodash exposes standardized `eox:activity` DOM events so an embedding application can implement analytics without coupling the dashboard to an analytics provider. These events do not set cookies, submit telemetry, or manage analytics sessions.

## Listening

Listen for `eox:activity` on the dashboard's containing element (or `eo-dash` when embedded as a web component). Events bubble and are composed, including across a shadow root. They originate within the widget that owns the interaction, not on `window`, so listeners can distinguish multiple dashboard instances.

```js
container.addEventListener("eox:activity", (event) => {
  const { element, action, payload, originalEvent } = event.detail;
  // Filter and sanitize fields according to the host application's consent and analytics policy.
});
```

## Contract

Every dashboard interaction emits an `eox:activity` envelope with `element: "eo-dash"`:

```js
{
  element: "eo-dash",
  action: "indicator-change",
  payload: {
    context: "compare",
    // Interaction-specific fields.
  },
  originalEvent: /* initiating event, when available */
}
```

`context` is `primary` or `compare`. The same action names apply to normal and comparison widgets; consumers do not need separate handlers for each side.

| Action | Meaning |
| --- | --- |
| `template-change` | A user chooses a dashboard template. |
| `indicator-change` | A user selects a primary or comparison indicator. |
| `poi-change` | A user selects or clears a point of interest. |
| `date-change` | A user commits a date or date range, including chart-driven selection. |
| `item-change` | A user chooses a catalog item. |
| `process-execute` | A validated process starts in response to a click or an explicitly user-attributed auto-execution change. Includes `processId`, `indicator`, `parameters`, and `source`. |
| `process-reset` | A user resets the processing form and outputs back to defaults (`reset-button`). Includes `indicator` and `source`. |
| `process-download` | A user clicks a button to download process results (`download-button` or `job-list`). |
| `layer-config-change` | A user edits layer configuration (`field: "config"`), layer datetime (`field: "datetime"`), or resets layer customizations (`field: "reset"`). |
| `mosaic-range-change` | A user commits the start/end range used for a mosaic. |
| `map-view-change` | Map view updates on `moveend` (2D or 3D globe), including both user pan/zoom interactions and programmatic transitions (fly-tos, extent zooms, and 2D/3D switches). Includes geographic center `x`/`y`, zoom `z`, and `mapId`. |
| `map-button-open` | A user opens a supported map toolbar panel. Includes a stable button `id` and `mapId`. |

EOxElements retain ownership of their native `eox:activity` events (such as STAC information link clicks). Where eodash translates a child interaction into a dashboard-level `eo-dash` action, it suppresses the corresponding child `eox:activity` event at the widget boundary to avoid duplicate telemetry.
