import { beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import EodashMapBtns from "^/EodashMap/EodashMapBtns.vue";
import { useHandleMapMoveEnd } from "^/EodashMap/methods";
import {
  mapEl,
  mapCompareEl,
  isGlobe,
  poi,
  comparePoi,
  compareIndicator,
  activeTemplate,
} from "@/store/states";
import { provideEodashInstance } from "@/composables";
import {
  mountAsyncComponent,
  mountComponent,
  mockEodash,
  stubCustomElement,
} from "../../support/mount";

vi.mock("@eox/geosearch", () => ({}));
vi.mock("@eox/feedback", () => ({}));
stubCustomElement("eox-feedback");
const emit = vi.hoisted(() => vi.fn());
vi.mock("@/composables/useActivity", async (importOriginal) => ({
  .../** @type {object} */ (await importOriginal()),
  useEodashActivity: () => emit,
}));
vi.mock("@/eodashSTAC/mosaic", () => ({
  useMosaicState: () => ({
    latestLayer: { value: null },
    isItemView: { value: false },
    visibilityThreshold: { value: 8 },
    hasDataInView: { value: true },
    returnToOverview: { emit: vi.fn() },
  }),
  normalizeGlobeZoom: (/** @type {number} */ z) => z,
}));
vi.mock("^/EodashProcess/methods/handling", () => ({
  loadPOiIndicator: vi.fn(),
}));

/** @param {string} label */
const button = (label) => {
  const element = [...document.querySelectorAll(".map-buttons button")].find(
    (node) => node.textContent?.includes(label),
  );
  if (!(element instanceof HTMLButtonElement))
    throw new Error(`Missing button ${label}`);
  return element;
};

describe("map toolbar opening activity", () => {
  beforeEach(() => {
    emit.mockClear();
    isGlobe.value = false;
    activeTemplate.value = "expert";
    poi.value = "";
    compareIndicator.value = "";
    comparePoi.value = "";
    mapCompareEl.value = /** @type {import("@eox/map").EOxMap} */ (
      Object.assign(document.createElement("div"), { id: "compare" })
    );
    mapEl.value = /** @type {import("@eox/map").EOxMap} */ (
      Object.assign(document.createElement("div"), { id: "main" })
    );
  });

  test("reports the explicit compare exit template change without an opening cascade", async () => {
    activeTemplate.value = "compare";
    await mountAsyncComponent(EodashMapBtns, {
      stubs: { ExportState: true, PopUp: true, EodashItemFilter: true },
      rootSetup: () => provideEodashInstance(),
    });
    expect(emit).not.toHaveBeenCalled();
    button("Close comparison").click();
    await nextTick();
    expect(activeTemplate.value).toBe("expert");
    expect(emit).toHaveBeenCalledExactlyOnceWith(
      "template-change",
      { template: "expert", previousTemplate: "compare" },
      expect.any(MouseEvent),
      "primary",
    );
    button("Compare mode").click();
    expect(emit).toHaveBeenCalledTimes(2);
    expect(emit.mock.calls[1]).toEqual([
      "map-button-open",
      { id: "compare-indicators", mapId: "compare" },
      expect.any(MouseEvent),
      "compare",
    ]);
  });

  test("reports template-change when selecting a compare indicator switches to compare template", async () => {
    activeTemplate.value = "expert";
    const ItemFilterStub = defineComponent({
      emits: ["select"],
      setup(_, { emit: emitStub }) {
        return () =>
          h(
            "button",
            {
              class: "stub-compare-select",
              onClick: (e) => emitStub("select", e),
            },
            "Pick Compare",
          );
      },
    });
    const PopUpStub = defineComponent({
      props: { modelValue: Boolean },
      setup(_, { slots }) {
        return () => h("div", slots.default?.());
      },
    });
    await mountAsyncComponent(EodashMapBtns, {
      stubs: {
        ExportState: true,
        PopUp: PopUpStub,
        EodashItemFilter: ItemFilterStub,
      },
      rootSetup: () => provideEodashInstance(),
    });
    const pickBtn = /** @type {HTMLButtonElement | null} */ (
      document.querySelector(".stub-compare-select")
    );
    expect(pickBtn).toBeTruthy();
    pickBtn?.click();
    await nextTick();
    expect(activeTemplate.value).toBe("compare");
    expect(emit).toHaveBeenCalledExactlyOnceWith(
      "template-change",
      { template: "compare", previousTemplate: "expert" },
      expect.anything(),
      "compare",
    );
  });

  test("reports back-to-POIs separately for populated primary and compare contexts", async () => {
    poi.value = "primary-poi";
    comparePoi.value = "compare-poi";
    await mountAsyncComponent(EodashMapBtns, {
      stubs: { ExportState: true, PopUp: true, EodashItemFilter: true },
      rootSetup: () => provideEodashInstance(),
    });
    button("Back to POIs").click();
    expect(emit).toHaveBeenCalledTimes(2);
    expect(emit).toHaveBeenCalledWith(
      "poi-change",
      { poi: null, previousPoi: "primary-poi", mapId: "main" },
      expect.any(MouseEvent),
      "primary",
    );
    expect(emit).toHaveBeenCalledWith(
      "poi-change",
      { poi: null, previousPoi: "compare-poi", mapId: "compare" },
      expect.any(MouseEvent),
      "compare",
    );
  });

  test.each([
    ["Extract storytelling configuration", "export-map"],
    ["Provide Feedback", "feedback"],
  ])(
    "reports %s only when opening with stable map identity",
    async (label, id) => {
      await mountAsyncComponent(EodashMapBtns, {
        eodash: mockEodash({
          brand: { feedback: { endpoint: "/feedback", schema: {} } },
        }),
        stubs: { ExportState: true, PopUp: true, EodashItemFilter: true },
        rootSetup: () => provideEodashInstance(),
      });
      expect(emit).not.toHaveBeenCalled();
      button(label).click();
      expect(emit).toHaveBeenCalledWith(
        "map-button-open",
        { id, mapId: "main" },
        expect.any(MouseEvent),
        "primary",
      );
      button(label).click();
      expect(emit).toHaveBeenCalledTimes(1);
      button(label).click();
      expect(emit).toHaveBeenCalledTimes(2);
    },
  );

  test("emits map-view-change on subsequent moveend after initial seed", async () => {
    /** @type {((evt: unknown) => void) | undefined} */
    let moveEndListener;
    const mapElement = ref(
      /** @type {any} */ ({
        id: "main",
        lonLatCenter: [10, 45],
        map: {
          on: (
            /** @type {string} */ type,
            /** @type {(evt: unknown) => void} */ cb,
          ) => {
            if (type === "moveend") moveEndListener = cb;
          },
          un: vi.fn(),
          getView: () => ({ getZoom: () => 5 }),
        },
      }),
    );
    const position = ref(/** @type {(number | undefined)[]} */ ([]));
    const Host = defineComponent({
      setup() {
        useHandleMapMoveEnd(mapElement, position);
        return () => h("div");
      },
    });
    await mountComponent(Host);
    // Initial seed populates position without emitting activity
    expect(position.value).toEqual([10, 45, 5]);
    expect(emit).not.toHaveBeenCalled();

    // Subsequent moveend with same coordinates does not emit
    moveEndListener?.({ map: mapElement.value.map });
    expect(emit).not.toHaveBeenCalled();

    // Subsequent moveend with new coordinates emits map-view-change
    mapElement.value.lonLatCenter = [12, 48];
    const evt = { map: mapElement.value.map };
    moveEndListener?.(evt);
    expect(position.value).toEqual([12, 48, 5]);
    expect(emit).toHaveBeenCalledExactlyOnceWith(
      "map-view-change",
      { x: 12, y: 48, z: 5, mapId: "main" },
      evt,
    );
  });

  test("emits compare indicator-change clear when closing comparison mode with an active compare indicator", async () => {
    activeTemplate.value = "compare";
    compareIndicator.value = "SO_salinity";
    try {
      await mountAsyncComponent(EodashMapBtns, {
        stubs: { ExportState: true, PopUp: true, EodashItemFilter: true },
        rootSetup: () => provideEodashInstance(),
      });
      button("Close comparison").click();
      await nextTick();
      expect(emit).toHaveBeenCalledWith(
        "indicator-change",
        {
          id: null,
          href: null,
          title: null,
          collection: null,
          indicator: null,
          poi: null,
        },
        expect.any(MouseEvent),
        "compare",
      );
      expect(emit).toHaveBeenCalledWith(
        "template-change",
        { template: "expert", previousTemplate: "compare" },
        expect.any(MouseEvent),
        "primary",
      );
    } finally {
      compareIndicator.value = "";
    }
  });
});
