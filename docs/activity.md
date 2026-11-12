# User activity events

Eodash exposes DOM events so an embedding application can implement analytics without coupling the dashboard to an analytics provider. These events do not set cookies, submit telemetry, or manage analytics sessions.

## Listening

Listen on the dashboard's containing element (or `eo-dash` when embedded as a web component). Events bubble and are composed, including across a shadow root. They originate within the widget that owns the interaction, not on `window`, so listeners can distinguish multiple dashboard instances.

```js
container.addEventListener("eodash:indicator-change", (event) => {
  const { id, context } = event.detail;
  // Forward only the fields approved by the host application's data policy.
});

container.addEventListener("eox:activity", (event) => {
  const { element, action, payload } = event.detail;
  // Apply the host application's consent and analytics policy here.
});
```

Use the named events for application-specific semantics, or `eox:activity` for a shared stream of EOxElements and eodash interactions. Do not count both streams as separate interactions.

## Contract

Every application event has a corresponding `eox:activity` envelope:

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

`context` is `primary` or `compare`. The same event names apply to normal and comparison widgets; consumers do not need separate handlers for each side. Original events are supplied for in-memory provenance, not as serializable analytics data. Never forward an entire event or its DOM target to an analytics service.

| Event | Meaning |
| --- | --- |
| `eodash:template-change` | A user chooses a dashboard template. |
| `eodash:indicator-change` | A user selects a primary or comparison indicator. |
| `eodash:poi-change` | A user selects or clears a point of interest. |
| `eodash:date-change` | A user commits a date or date range, including chart-driven selection. |
| `eodash:item-change` | A user chooses a catalog item. |
| `eodash:process-execute` | A validated process starts in response to a click or an explicitly user-attributed auto-execution change. Includes `processId`, `indicator`, a parameter snapshot, and `source`. This reports the execution request, not successful completion. |
| `eodash:layer-config-change` | A user edits layer configuration or layer datetime. |
| `eodash:mosaic-range-change` | A user commits the start/end range used for a mosaic. |
| `eodash:map-view-change` | A user commits map navigation. Includes geographic center `x`/`y`, zoom `z`, and a longitude/latitude `bbox`. |
| `eodash:map-button-open` | A user opens a supported map toolbar panel. Includes a stable button identifier. |

Initialization, URL restoration, store synchronization, and programmatic property updates do not create application activity. Selecting an indicator or item reports the user's selection intent; it does not assert that subsequent network requests succeeded. Map navigation is reported on commit rather than every pointer movement.

### Supported boundaries

Translations of EOxElements functional events require the synchronous `event.isUser === true` metadata introduced with EOxElements activity tracking. Unmarked events still perform their existing functional work but are not guessed to be user activity. Install an EOxElements release containing that metadata before enabling this integration in a deployed application; the previously published packages do not provide it.

DatePicker and TimeSlider control the shared dashboard date and report `primary` context; they do not expose independent comparison-date controls. Chart, layer configuration, indicator/item selection, and 2D map navigation report their explicit primary/compare owner.

The built-in POI action currently covered is “Back to POIs,” with one clear event per populated primary/compare selection. This checkout has no dedicated POI selection UI: URL-restored POIs and process-result loads remain silent. A custom POI selector must emit from its own user handler rather than attributing all store loads to users.

Map navigation covers OpenLayers 2D gestures and toolbar zoom, including comparison maps and shared views. It does not cover 3D globe camera navigation. Ownership uses public OpenLayers input and movement events; an external animated fit/fly started during an accepted wheel debounce or active gesture can be included in the same committed movement. Programmatic movement without an active input marker remains silent. Map panel opening covers the supported export, feedback, and comparison panels; geosearch retains its own EOxElements activity.

EOxElements retain ownership of their native activity, including STAC information link clicks. Where eodash translates a child interaction into an application event, it suppresses that corresponding child activity at the ownership boundary rather than reporting the same action twice. Unrelated child activity remains available.

## Payload safety

Payloads are detached snapshots. The dispatcher omits credential-like keys (including passwords, tokens, authorization, cookies, API keys, and usernames), functions, DOM nodes, unsupported class instances, and circular references. URL values lose authentication, query strings, and fragments. Nesting, string length, and collection size are bounded.

This is not a substitute for the host's data policy: arbitrary user-entered text may contain sensitive information even when its field name is not credential-like. Forward only the fields the analytics integration requires. Do not serialize `originalEvent`.
