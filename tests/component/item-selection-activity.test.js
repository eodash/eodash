import { beforeEach, describe, expect, test, vi } from "vitest";
import EodashItemCatalog from "^/EodashItemCatalog/index.vue";
import { indicator, mapEl, mapCompareEl } from "@/store/states";
import { mountAsyncComponent } from "../support/mount";

vi.mock("@eox/itemfilter", () => ({}));
vi.mock("@/plugins/axios", () => {
  const client = {
    get: vi.fn(async () => ({
      data: { features: [], properties: {}, summaries: {} },
    })),
  };
  return { default: client, axios: client };
});
const selectItem = vi.hoisted(() => vi.fn());
vi.mock("^/EodashItemCatalog/methods/handlers", () => ({
  createOnSelectHandler: () => selectItem,
  createOnFilterHandler: () => vi.fn(),
  createOnMouseEnterResult: () => vi.fn(),
  createOnMouseLeaveResult: () => vi.fn(),
}));
vi.mock("^/EodashItemCatalog/methods/map", () => ({
  useSearchOnMapMove: vi.fn(),
  useRenderItemsFeatures: vi.fn(),
  useHoverTooltip: vi.fn(),
  useRenderOnFeatureClick: vi.fn(),
  renderItemsFeatures: vi.fn(),
}));
vi.mock("@/eodashSTAC/mosaic", () => ({
  useMosaicState: () => ({
    isItemView: { value: false },
    latestLayer: { value: null },
    visibilityThreshold: { value: 0 },
    returnToOverview: { on: () => () => {} },
    mosaicEndpoint: { value: null },
  }),
  useInitMosaic: vi.fn(),
  renderLatestMosaic: vi.fn(),
  useScheduleMosaicUpdate: () => vi.fn(),
}));

describe("item catalog selection activity", () => {
  beforeEach(() => {
    indicator.value = "";
    mapEl.value = null;
    mapCompareEl.value = null;
    selectItem.mockClear();
  });

  test.each([false, true])(
    "reports item selection and repeat-click clear in its context (compare=%s)",
    async (enableCompare) => {
      await mountAsyncComponent(EodashItemCatalog, {
        props: { enableCompare },
        initialState: {
          stac: {
            stac: [{ id: "collection-a" }],
            stacEndpoint: "https://stac",
            selectedItem: { id: "existing" },
            selectedCompareItem: { id: "existing" },
          },
        },
      });
      const filter = document.querySelector("eox-itemfilter");
      if (!filter) throw new Error("Missing itemfilter");
      const root = filter.parentElement;
      const semantic = vi.fn();
      const activity = vi.fn();
      root?.addEventListener("eodash:item-change", semantic);
      root?.addEventListener("eox:activity", activity);
      const event = Object.assign(
        new CustomEvent("select", {
          detail: { id: "new", collection: "collection-a", geometry: {} },
        }),
        { isUser: true },
      );
      filter.dispatchEvent(event);
      expect(selectItem).toHaveBeenCalledWith(event);
      expect(semantic).toHaveBeenCalledTimes(1);
      expect(semantic.mock.calls[0][0].detail).toEqual({
        id: "new",
        href: null,
        title: null,
        collection: "collection-a",
        context: enableCompare ? "compare" : "primary",
      });
      expect(activity.mock.calls[0][0].detail.originalEvent).toBe(event);
      filter.dispatchEvent(
        new CustomEvent("eox:activity", {
          bubbles: true,
          detail: {
            action: "select",
            payload: { id: "new", collection: "collection-a" },
          },
        }),
      );
      expect(activity).toHaveBeenCalledTimes(1);
      filter.dispatchEvent(
        Object.assign(
          new CustomEvent("select", { detail: { id: "existing" } }),
          { isUser: true },
        ),
      );
      expect(semantic.mock.calls[1][0].detail.id).toBeNull();
    },
  );
});
