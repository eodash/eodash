import { useEodashActivity } from "@/composables/useActivity";

/**
 * Attribute selections at their UI entry point, not from subsequent store updates.
 * @param {'indicator-change' | 'item-change'} action
 * @param {() => 'primary' | 'compare'} context
 */
export const useSelectionActivity = (action, context) => {
  const emitActivity = useEodashActivity();
  /** @type {{ target: EventTarget | null, id: unknown, href: unknown } | null} */
  let handled = null;

  /**
   * @param {CustomEvent & { isUser?: boolean, originalEvent?: Event }} event
   * @param {{ id?: string, href?: string, title?: string, collection?: string } | null} selection
   */
  const select = (event, selection) => {
    if (event.isUser !== true) return;
    const payload = {
      id: selection?.id ?? null,
      href: selection?.href ?? null,
      title: selection?.title ?? null,
      collection: selection?.collection ?? null,
    };
    emitActivity(action, payload, event.originalEvent ?? event, context());
    const interaction = {
      target: event.target,
      id: event.detail?.id,
      href: event.detail?.href,
    };
    handled = interaction;
    queueMicrotask(() => {
      if (handled === interaction) handled = null;
    });
  };

  /** @param {CustomEvent<{ action?: string, payload?: { id?: string, href?: string } | null }>} event */
  const onActivity = (event) => {
    if (
      handled &&
      event.target === handled.target &&
      event.detail?.action === "select" &&
      event.detail.payload?.id === handled.id &&
      event.detail.payload?.href === handled.href
    ) {
      event.stopPropagation();
      handled = null;
    }
  };

  return { select, onActivity };
};
