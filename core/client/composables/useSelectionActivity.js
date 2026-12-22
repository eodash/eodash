import {
  useEodashActivity,
  createTransientSuppressor,
  enrichChildActivity,
} from "./useActivity";

/**
 * Attribute selections at their UI entry point, not from subsequent store updates.
 * @param {'indicator-change' | 'item-change'} action
 * @param {() => 'primary' | 'compare'} context
 */
export const useSelectionActivity = (action, context) => {
  const emitActivity = useEodashActivity();
  const suppressor = createTransientSuppressor(
    /**
     * @param {CustomEvent} event
     * @param {{ target: EventTarget | null; id: unknown; href: unknown }} handled
     */
    (event, handled) => {
      const payload =
        /** @type {{ id?: unknown; href?: unknown } | undefined} */ (
          event.detail?.payload
        );
      return (
        event.target === handled.target &&
        event.detail?.action === "select" &&
        payload?.id === handled.id &&
        payload?.href === handled.href
      );
    },
  );

  /**
   * @param {CustomEvent & { isUser?: boolean, originalEvent?: Event }} event
   * @param {{ id?: string, indicator?: string | null, poi?: string | null, href?: string, title?: string, collection?: string } | null} selection
   */
  const select = (event, selection) => {
    if (event.isUser !== true) return;
    const payload = {
      id: selection?.id ?? null,
      href: selection?.href ?? null,
      title: selection?.title ?? null,
      collection: selection?.collection ?? null,
      ...(selection && "indicator" in selection
        ? { indicator: selection.indicator ?? null }
        : {}),
      ...(selection && "poi" in selection
        ? { poi: selection.poi ?? null }
        : {}),
    };
    emitActivity(action, payload, event.originalEvent ?? event, context());
    suppressor.mark({
      target: event.target,
      id: event.detail?.id,
      href: event.detail?.href,
    });
  };

  /** @param {CustomEvent<{ action?: string, payload?: { id?: string, href?: string } | null }>} event */
  const onActivity = (event) => {
    if (!suppressor.intercept(event)) {
      enrichChildActivity(event, context());
    }
  };

  return { select, onActivity };
};

const TIMECONTROL_SELECTION_ACTIONS = [
  "select",
  "select:date",
  "select:step",
  "select:calendar",
];

/**
 * Stop propagation of redundant child eox-timecontrol activity events
 * that are translated into dashboard date/mosaic events.
 * @param {CustomEvent<{ element?: string, action?: string }>} event
 * @param {string[]} [extraActions]
 */
export function filterTimeControlActivity(event, extraActions = []) {
  if (
    event.detail?.element?.startsWith("eox-timecontrol") &&
    [...TIMECONTROL_SELECTION_ACTIONS, ...extraActions].includes(
      event.detail.action ?? "",
    )
  ) {
    event.stopPropagation();
    return;
  }
  enrichChildActivity(event, "primary");
}
