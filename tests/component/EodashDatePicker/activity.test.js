import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import EodashDatePicker from "^/EodashDatePicker.vue";
import { datetime } from "@/store/states";
import { eodashCollections } from "@/store/stac";
import { mountComponent, stubCustomElement } from "../../support/mount";

vi.mock("@eox/timecontrol", () => ({}));
vi.mock("@/store/actions", () => ({
  setDatetime: vi.fn((value) => {
    datetime.value = value;
    return Promise.resolve();
  }),
}));

stubCustomElement(
  "eox-timecontrol",
  class extends HTMLElement {
    dateChange() {}
    getTimeControlPicker() {
      return null;
    }
  },
);

const START = "2024-01-01T00:00:00.000Z";
const NEXT = "2024-02-01T00:00:00.000Z";
/** @type {Record<string, any>[]} */
let activities;
/** @param {Event} event */
const capture = (event) =>
  activities.push(/** @type {CustomEvent} */ (event).detail);

/** @param {string} selector */
function element(selector) {
  const el = document.querySelector(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
/** @param {Element} el @param {string} type @param {object} detail @param {boolean} [isUser] */
function dispatch(el, type, detail, isUser) {
  const event = new CustomEvent(type, { detail });
  if (isUser !== undefined)
    Object.defineProperty(event, "isUser", { value: isUser });
  el.dispatchEvent(event);
  return event;
}
/** @param {Element} el @param {string} source @param {string} action @param {object} [payload] */
const childActivity = (el, source, action, payload = {}) =>
  el.dispatchEvent(
    new CustomEvent("eox:activity", {
      detail: { element: source, action, payload },
      bubbles: true,
      composed: true,
    }),
  );

function seedDates() {
  eodashCollections.push(
    /** @type {import("@eodash/stac").Reader} */ (
      /** @type {unknown} */ ({
        stac: { id: "collection", title: "Collection" },
        getDates: async () => [new Date(START), new Date(NEXT)],
      })
    ),
  );
}

beforeEach(() => {
  activities = [];
  datetime.value = START;
  eodashCollections.splice(0);
  vi.clearAllMocks();
  document.addEventListener("eox:activity", capture);
});
afterEach(() => {
  document.removeEventListener("eox:activity", capture);
});

describe("EodashDatePicker activity", () => {
  test("date picker emits one plain primary activity and preserves its functional event", async () => {
    await mountComponent(EodashDatePicker);
    const el = element("eox-timecontrol");
    const functional = vi.fn();
    el.addEventListener("select", functional);
    const detail = { date: [new Date(NEXT), new Date(NEXT)] };
    dispatch(el, "select", detail, true);
    childActivity(el, "eox-timecontrol", "select:calendar", detail);
    await expect.poll(() => activities.length).toBe(1);
    expect(functional.mock.calls[0][0].detail).toBe(detail);
    expect(activities[0]).toMatchObject({
      element: "eo-dash",
      action: "date-change",
      payload: {
        source: "date-picker",
        datetime: NEXT,
        previousDatetime: START,
        context: "primary",
      },
    });
    childActivity(el, "eox-timecontrol", "update:view");
    expect(activities).toHaveLength(2);
  });

  test("date picker emits date-change on initial selection when datetime is unassigned", async () => {
    datetime.value = "";
    await mountComponent(EodashDatePicker);
    const el = element("eox-timecontrol");
    const detail = { date: [new Date(NEXT), new Date(NEXT)] };
    dispatch(el, "select", detail, true);
    await expect.poll(() => activities.length).toBe(1);
    expect(activities[0]).toMatchObject({
      element: "eo-dash",
      action: "date-change",
      payload: {
        source: "date-picker",
        datetime: NEXT,
        previousDatetime: null,
        context: "primary",
      },
    });
  });

  test.each([false, undefined])(
    "date picker store synchronization and isUser=%s selections emit no activity",
    async (isUser) => {
      await mountComponent(EodashDatePicker);
      datetime.value = NEXT;
      await Promise.resolve();
      dispatch(
        element("eox-timecontrol"),
        "select",
        { date: [new Date(START), new Date(START)] },
        isUser,
      );
      await expect.poll(() => datetime.value).toBe(START);
      expect(activities).toEqual([]);
    },
  );

  test("date picker oldest/newest buttons carry their source and selection", async () => {
    seedDates();
    await mountComponent(EodashDatePicker, {
      initialState: { stac: { selectedStac: { id: "collection" } } },
    });
    element("#eodash-date-newest").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await expect.poll(() => activities.length).toBe(1);
    expect(activities[0].payload).toMatchObject({
      datetime: NEXT,
      selection: "newest",
    });
    element("#eodash-date-oldest").dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await expect.poll(() => activities.length).toBe(2);
    expect(activities[1].payload).toMatchObject({
      datetime: START,
      selection: "oldest",
    });
  });
});
