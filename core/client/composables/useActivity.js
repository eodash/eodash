import { getCurrentInstance } from "vue";

/** @typedef {import("./activity").ActivityContext} ActivityContext */
/** @typedef {import("./activity").ActivityValue} ActivityValue */

const sensitiveKey =
  /password|passwd|secret|token|authorization|cookie|credential|api[-_]?key|username/i;

/**
 * Snapshot telemetry without retaining reactive state, credentials, or runtime objects.
 * Unsupported values and excessive nesting are omitted; URLs never retain query data.
 * @param {unknown} value
 * @param {WeakSet<object>} [seen]
 * @param {number} [depth]
 * @returns {ActivityValue | undefined}
 */
export function snapshotActivityPayload(
  value,
  seen = new WeakSet(),
  depth = 0,
) {
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number")
    return Number.isFinite(value) ? value : undefined;
  if (typeof value === "string") {
    if (
      /^(?:[a-z][a-z\d+.-]*:\/\/|\/|\.{1,2}\/|[?#])/i.test(value) ||
      /^[^\s]*[?#]/.test(value)
    ) {
      try {
        const url = new URL(value, window.location.href);
        url.username = "";
        url.password = "";
        url.search = "";
        url.hash = "";
        return url.href.slice(0, 2048);
      } catch {
        return "[invalid URL]";
      }
    }
    return value.slice(0, 2048);
  }
  if (typeof value !== "object" || depth > 8 || seen.has(value))
    return undefined;
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return value
        .slice(0, 200)
        .map(
          (entry) => snapshotActivityPayload(entry, seen, depth + 1) ?? null,
        );
    }
    if (
      Object.getPrototypeOf(value) !== Object.prototype &&
      Object.getPrototypeOf(value) !== null
    )
      return undefined;
    /** @type {{ [key: string]: ActivityValue }} */
    const result = {};
    for (const [key, entry] of Object.entries(value).slice(0, 200)) {
      if (sensitiveKey.test(key)) continue;
      const snapshot = snapshotActivityPayload(entry, seen, depth + 1);
      if (snapshot !== undefined)
        Object.defineProperty(result, key, {
          value: snapshot,
          enumerable: true,
        });
    }
    return result;
  } finally {
    seen.delete(value);
  }
}

/**
 * Dispatch application semantics and one standardized activity envelope.
 * Functional EOxElements events are not changed by this dispatcher.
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
  const snapshot = snapshotActivityPayload({ ...payload, context });
  const detail =
    snapshot && typeof snapshot === "object" ? snapshot : { context };
  // The eodash:<action> event carries the committed dashboard interaction.
  target.dispatchEvent(
    new CustomEvent(`eodash:${action}`, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
  // eox:activity exposes the same interaction in the shared activity stream.
  target.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail: { element: "eo-dash", action, payload: detail, originalEvent },
      bubbles: true,
      composed: true,
    }),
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
