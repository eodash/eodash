import { getCurrentInstance } from "vue";

/** @typedef {import("./activity").ActivityContext} ActivityContext */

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
        payload: { ...payload, context },
        originalEvent,
      },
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
