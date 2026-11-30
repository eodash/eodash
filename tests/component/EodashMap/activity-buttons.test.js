import { beforeEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";
import EodashMapBtns from "^/EodashMap/EodashMapBtns.vue";
import {
  mapEl,
  mapCompareEl,
  isGlobe,
  poi,
  comparePoi,
  activeTemplate,
} from "@/store/states";
import { provideEodashInstance } from "@/composables";
import {
  mountAsyncComponent,
  mockEodash,
  stubCustomElement,
} from "../../support/mount";

vi.mock("@eox/geosearch", () => ({}));
vi.mock("@eox/feedback", () => ({}));
stubCustomElement("eox-feedback");
const emit = vi.hoisted(() => vi.fn());
vi.mock("@/composables/useActivity", () => ({ useEodashActivity: () => emit }));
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
});
