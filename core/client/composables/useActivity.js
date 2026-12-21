import { getCurrentInstance } from "vue";
import { compareIndicator, comparePoi, indicator, poi } from "@/store/states";

/** @typedef {"primary" | "compare"} ActivityContext */

/** @type {WeakSet<object>} */
const enrichedPayloads = new WeakSet();

/**
 * Resolve the active indicator identifier for a dashboard pane context.
 * @param {ActivityContext} context
 * @returns {string}
 */
function getActiveIndicator(context) {
  return context === "compare" ? compareIndicator.value : indicator.value;
}

/**
 * Resolve the active point-of-interest identifier for a dashboard pane context.
 * @param {ActivityContext} context
 * @returns {string}
 */
function getActivePoi(context) {
  return context === "compare" ? comparePoi.value : poi.value;
}

/**
 * Resolve an explicit override (`null` or non-empty string) against a store fallback.
 * @param {unknown} explicit
 * @param {string} active
 * @returns {string | null | undefined}
 */
function resolveContextField(explicit, active) {
  if (explicit === null) return null;
  if (typeof explicit === "string" && explicit) return explicit;
  return active || undefined;
}

/**
 * Merge `context` and the active non-empty `indicator` and `poi` into an
 * activity payload, preserving explicit non-empty overrides or explicit `null`
 * clears while omitting empty-string values when unselected.
 *
 * @param {Record<string, unknown>} payload
 * @param {ActivityContext} context
 * @returns {Record<string, unknown>}
 */
function buildContextualPayload(payload, context) {
  const { indicator: explicitIndicator, poi: explicitPoi, ...rest } = payload;
  const resolvedIndicator = resolveContextField(
    explicitIndicator,
    getActiveIndicator(context),
  );
  const resolvedPoi = resolveContextField(explicitPoi, getActivePoi(context));
  return {
    ...(resolvedIndicator !== undefined
      ? { indicator: resolvedIndicator }
      : {}),
    ...(resolvedPoi !== undefined ? { poi: resolvedPoi } : {}),
    ...rest,
    context,
  };
}

/**
 * Dispatch a standardized activity envelope for dashboard user interactions.
 * @param {EventTarget} target
 * @param {string} action
 * @param {Record<string, unknown>} payload
 * @param {unknown} [originalEvent]
 * @param {ActivityContext} [context]
 */
export function dispatchEodashActivity(
  target,
  action,
  payload,
  originalEvent,
  context = "primary",
) {
  target.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail: {
        element: "eo-dash",
        action,
        payload: buildContextualPayload(payload, context),
        originalEvent,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/**
 * Check whether a value is a plain object literal (`{}` or `Object.create(null)`),
 * excluding `Array`, `FormData`, OpenLayers class instances, etc.
 *
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
  if (!value || typeof value !== "object") return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Enrich bubbling child EOxElements `eox:activity` payloads once at the
 * innermost dashboard boundary with active `context` ("primary" | "compare")
 * and `indicator`, without mutating the child's original payload reference,
 * corrupting non-plain payload instances (`FormData`, `Array`, OpenLayers `Layer`),
 * or re-cloning at outer ancestor boundaries.
 *
 * @param {Event} event
 * @param {ActivityContext} [context="primary"]
 */
export function enrichChildActivity(event, context = "primary") {
  const detail =
    /** @type {CustomEvent<{ element?: string; payload?: unknown }>["detail"]} */ (
      /** @type {CustomEvent} */ (event).detail
    );
  if (!detail || typeof detail !== "object" || detail.element === "eo-dash") {
    return;
  }
  const rawPayload = detail.payload;
  if (
    rawPayload &&
    typeof rawPayload === "object" &&
    enrichedPayloads.has(rawPayload)
  ) {
    return;
  }

  /** @type {object} */
  let enriched;
  if (rawPayload == null || isPlainObject(rawPayload)) {
    const plain = rawPayload ?? {};
    const resolvedContext =
      plain.context === "compare" || plain.context === "primary"
        ? /** @type {ActivityContext} */ (plain.context)
        : context;
    enriched = buildContextualPayload(plain, resolvedContext);
  } else if (Array.isArray(rawPayload)) {
    const activeIndicator = getActiveIndicator(context);
    const activePoi = getActivePoi(context);
    enriched = Object.assign([...rawPayload], {
      ...(activeIndicator ? { indicator: activeIndicator } : {}),
      ...(activePoi ? { poi: activePoi } : {}),
      context,
    });
  } else {
    const activeIndicator = getActiveIndicator(context);
    const activePoi = getActivePoi(context);
    const maybeGetter =
      typeof rawPayload === "object" &&
      typeof (/** @type {{ get?: unknown }} */ (rawPayload).get) === "function"
        ? /** @type {{ get: (key: string) => unknown }} */ (rawPayload)
        : null;
    const id = maybeGetter?.get("id");
    const title = maybeGetter?.get("title");
    enriched = {
      value: rawPayload,
      ...(typeof id === "string" && id ? { id } : {}),
      ...(typeof title === "string" && title ? { title } : {}),
      ...(activeIndicator ? { indicator: activeIndicator } : {}),
      ...(activePoi ? { poi: activePoi } : {}),
      context,
    };
  }

  enrichedPayloads.add(enriched);
  detail.payload = enriched;
}

/**
 * Extract default values from a JSONForm `schema.properties` map, including
 * nested object properties such as `format: "minmax"` (`{ vmin, vmax }`).
 *
 * @param {Record<string, unknown> | undefined} schemaProps
 * @returns {Record<string, unknown>}
 */
function extractSchemaDefaults(schemaProps) {
  if (!schemaProps || typeof schemaProps !== "object") return {};
  /** @type {Record<string, unknown>} */
  const defaults = {};
  for (const [key, rawProp] of Object.entries(schemaProps)) {
    if (!rawProp || typeof rawProp !== "object") continue;
    const prop = /** @type {Record<string, unknown>} */ (rawProp);
    if ("default" in prop && prop.default !== undefined) {
      defaults[key] = prop.default;
    } else if (prop.properties && typeof prop.properties === "object") {
      const nested = extractSchemaDefaults(
        /** @type {Record<string, unknown>} */ (prop.properties),
      );
      if (Object.keys(nested).length > 0) {
        defaults[key] = nested;
      }
    }
  }
  return defaults;
}

/**
 * Determine which top-level form keys changed between the previous layer config
 * snapshot (or schema defaults on first edit) and the new `jsonformValue`.
 *
 * @param {Record<string, unknown> | undefined} previous
 * @param {Record<string, unknown> | null | undefined} current
 * @param {Record<string, unknown> | undefined} [schemaProps]
 * @returns {string[]}
 */
export function diffLayerConfigKeys(previous, current, schemaProps) {
  if (!current || typeof current !== "object") return [];
  const baseline = previous ?? extractSchemaDefaults(schemaProps);
  if (Object.keys(baseline).length === 0) return Object.keys(current);
  return Object.keys(current).filter(
    (key) => JSON.stringify(baseline[key]) !== JSON.stringify(current[key]),
  );
}

/**
 * Capture the owning Vue component once; emit from its own DOM boundary, not window.
 * A fragment's anchor parent remains scoped to the mounted dashboard instance.
 * @returns {(action: string, payload: Record<string, unknown>, originalEvent?: unknown, context?: ActivityContext) => void}
 */
export function useEodashActivity() {
  const instance = getCurrentInstance();
  return (action, payload, originalEvent, context = "primary") => {
    const node = instance?.vnode.el;
    const target = node instanceof Element ? node : node?.parentElement;
    if (target)
      dispatchEodashActivity(target, action, payload, originalEvent, context);
  };
}

/**
 * Create a transient activity suppressor that intercepts and suppresses a matching
 * bubbling child eox:activity event during the current microtask.
 *
 * @template T
 * @param {(event: CustomEvent<{ element?: string; action?: string; payload?: unknown; originalEvent?: unknown }>, context: T) => boolean} match
 * @returns {{ mark: (context: T) => void, intercept: (event: Event) => boolean }}
 */
export function createTransientSuppressor(match) {
  /** @type {T | undefined} */
  let activeContext;

  /** @param {T} context */
  const mark = (context) => {
    activeContext = context;
    queueMicrotask(() => {
      if (activeContext === context) activeContext = undefined;
    });
  };

  /** @param {Event} event */
  const intercept = (event) => {
    if (
      activeContext !== undefined &&
      match(
        /** @type {CustomEvent<{ element?: string; action?: string; payload?: unknown; originalEvent?: unknown }>} */ (
          event
        ),
        activeContext,
      )
    ) {
      event.stopPropagation();
      activeContext = undefined;
      return true;
    }
    return false;
  };

  return { mark, intercept };
}
