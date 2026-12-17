import { beforeEach, describe, expect, test, vi } from "vitest";
import EodashMap from "^/EodashMap/index.vue";
import {
  availableMapProjection,
  compareIndicator,
  errorState,
  indicator,
  mapEl,
  mapPosition,
  poi,
  tooltipAdapter,
} from "@/store/states";
import {
  hasRestoredView,
  layerControlFormValue,
  shouldZoomToExtent,
} from "@/utils/states";
import { updateIndicatorLayers } from "@/eodashSTAC/layers";
import { flatStylesToStyleFunction } from "ol/render/canvas/style.js";
import { mountAsyncComponent, stubCustomElement } from "../../support/mount";

// `layers.js` reaches for the extent transform; the zoom itself is unit tested
vi.mock("@eox/map", () => ({ transformExtent: (/** @type {any} */ e) => e }));
vi.mock("@eox/map/src/plugins/advancedLayersAndSources", () => ({}));
vi.mock("@eox/map/src/plugins/globe", () => ({}));

// Map composables (STAC -> layers) are spied; useUpdateTooltipProperties can seed tooltip props.
const seed = vi.hoisted(() => ({ main: /** @type {any[] | null} */ (null) }));
const methods = vi.hoisted(() => ({
  useHandleMapMoveEnd: vi.fn(),
  useMapLoading: vi.fn(),
  useUpdateTooltipProperties: vi.fn(),
}));
vi.mock("^/EodashMap/methods", () => ({
  useHandleMapMoveEnd: methods.useHandleMapMoveEnd,
  useMapLoading: methods.useMapLoading,
  useUpdateTooltipProperties: vi.fn(
    (
      /** @type {any} */ _c,
      /** @type {any} */ propsRef,
      /** @type {any} */ isCompare,
    ) => {
      if (seed.main && !isCompare) propsRef.value = seed.main;
    },
  ),
}));

vi.mock("@/eodashSTAC/layers", { spy: true });

// Capture the props forwarded to the (separately tested) buttons component.
const btnsCapture = vi.hoisted(() => ({ props: /** @type {any} */ (null) }));
vi.mock("^/EodashMap/EodashMapBtns.vue", () => ({
  default: {
    name: "BtnsStub",
    props: [
      "exportMap",
      "changeProjection",
      "compareIndicators",
      "backToPOIs",
      "enableSearch",
      "enableZoom",
      "enableFeedback",
      "projectionOptions",
      "enableGeolocation",
      "searchParams",
    ],
    setup(/** @type {any} */ props) {
      btnsCapture.props = props;
      return {};
    },
    template: "<div class='btns-stub' />",
  },
}));

/** @param {any[]} [layers] */
const compileStyles = (layers = []) => {
  for (const layer of layers) {
    if (layer.style) {
      flatStylesToStyleFunction([layer.style]);
    }
    compileStyles(layer.layers);
  }
};

// Minimal eox-map so onMounted's `globeConfig.terrain` assignment succeeds (an
// unhandled throw there cascades into unrelated failures). Styles go through the
// real ol compiler, group children included as eox-map compiles them, to check
// ol thrown errors.
stubCustomElement(
  "eox-map",
  class extends HTMLElement {
    globeConfig = {};
    /** @type {any[]} */
    #layers = [];
    set layers(value) {
      compileStyles(value);
      this.#layers = value;
    }
    get layers() {
      return this.#layers;
    }
  },
);

/** @returns {(Element & Record<string, any>) | null} The main eox-map element. */
const mainMap = () => document.querySelector("eox-map#main");
/** @returns {(Element & Record<string, any>) | undefined} The main tooltip element. */
const mainTooltip = () =>
  /** @type {any} */ (document.querySelectorAll("eox-map-tooltip")[0]);

describe("EodashMap", () => {
  beforeEach(() => {
    seed.main = null;
    availableMapProjection.value = "";
    indicator.value = "";
    compareIndicator.value = "";
    poi.value = "";
    mapEl.value = null;
    mapPosition.value = [];
    tooltipAdapter.value = null;
    layerControlFormValue.value = {};
    errorState.value = { message: "", details: "", severity: "error" };
    hasRestoredView.value = false;
    vi.mocked(updateIndicatorLayers).mockReset().mockResolvedValue([]);
    for (const fn of Object.values(methods)) vi.mocked(fn).mockClear();
  });

  describe("eox-map property wiring", () => {
    test("clones the base layers onto the map", async () => {
      await mountAsyncComponent(EodashMap, {
        props: {
          baseLayers: [{ type: "Tile", properties: { id: "custom-base" } }],
        },
      });

      await expect.poll(() => mainMap()?.layers).toBeTruthy();
      // grouped at mount, so the first render replaces the group rather than
      // inserting a second one beside loose layers
      expect(mainMap()?.layers[0].properties.id).toBe("BaseLayersGroup");
      expect(mainMap()?.layers[0].layers[0].properties.id).toBe("custom-base");
    });

    test("publishes zoomToExtent for the layer update to read", async () => {
      const state = { stac: { selectedStac: { id: "coll" } } };

      await mountAsyncComponent(EodashMap, {
        props: { zoomToExtent: true },
        initialState: state,
      });
      await expect.poll(() => shouldZoomToExtent.value).toBe(true);

      await mountAsyncComponent(EodashMap, {
        props: { zoomToExtent: false },
        initialState: state,
      });
      await expect.poll(() => updateIndicatorLayers).toHaveBeenCalled();
      await expect.poll(() => shouldZoomToExtent.value).toBe(false);
    });

    test("binds center, zoom, controls and animation options onto eox-map", async () => {
      await mountAsyncComponent(EodashMap, {
        props: { center: [10, 20], zoom: 6 },
      });

      await expect.poll(() => mainMap()).toBeTruthy();
      const el = mainMap();
      expect(el?.center).toEqual([10, 20]);
      expect(el?.zoom).toBe(6);
      expect(el?.controls.Attribution).toBeTruthy();
      // Starts at 0 for the initial jump, bumped post-mount for smooth flyTo.
      await expect.poll(() => el?.animationOptions?.duration).toBe(1200);
    });

    test("formats cursor coordinates through the MousePosition control", async () => {
      await mountAsyncComponent(EodashMap);

      await expect.poll(() => mainMap()?.controls?.MousePosition).toBeTruthy();
      const format = mainMap()?.controls.MousePosition.coordinateFormat;
      expect(format([10, 20])).toBe("20.000 °N, 10.000 °E");
      expect(format([-10.5, -20.5])).toBe("20.500 °S, 10.500 °W");
      expect(format(null)).toBe("");
    });

    test("binds Geolocation control onto eox-map when enabled", async () => {
      await mountAsyncComponent(EodashMap, {
        props: { btns: { enableGeolocation: true } },
      });

      await expect.poll(() => mainMap()?.controls?.Geolocation).toBeTruthy();
      expect(mainMap()?.controls.Geolocation.tracking).toBe(true);
    });
  });

  describe("layer assignment", () => {
    // `case` takes pairs plus a fallback, so an even count is uncompilable
    const brokenStyle = /** @type {any} */ ([
      {
        type: "Vector",
        properties: { id: "broken" },
        style: {
          "text-value": ["case", ["get", "a"], "one", ["get", "b"], "two"],
        },
      },
    ]);

    test("banners what ol rejects rather than losing it to vue", async () => {
      await mountAsyncComponent(EodashMap, {
        props: { baseLayers: brokenStyle },
      });

      // ol's own wording, so the throw came back out of the assignment
      await expect
        .poll(() => errorState.value.details)
        .toContain("expected an odd number of arguments for case");
      expect(errorState.value.message).toBe(
        "Some layers could not be rendered correctly",
      );
      // the other layers still render, so it does not read as an error
      expect(errorState.value.severity).toBe("warning");
    });

    test("keeps the map usable after a rejected assignment", async () => {
      await mountAsyncComponent(EodashMap, {
        props: { baseLayers: brokenStyle, center: [10, 20] },
      });

      // contained: the element still mounts and its other props still bind
      await expect.poll(() => mainMap()).toBeTruthy();
      expect(mainMap()?.center).toEqual([10, 20]);
    });
  });

  describe("tooltip transform", () => {
    test("renames the key to the title and formats the numeric value", async () => {
      seed.main = [
        { id: "temp", title: "Temperature", decimals: 1, appendix: "°C" },
      ];
      await mountAsyncComponent(EodashMap);

      await expect.poll(() => mainTooltip()?.propertyTransform).toBeTruthy();
      expect(
        mainTooltip()?.propertyTransform({ key: "temp", value: "12.345" }),
      ).toEqual({ key: "Temperature", value: "12.3 °C" });
    });

    test("falls back to the tooltip adapter when no property matches", async () => {
      tooltipAdapter.value = () => ({ key: "adapted", value: "x" });
      await mountAsyncComponent(EodashMap);

      await expect.poll(() => mainTooltip()?.propertyTransform).toBeTruthy();
      expect(
        mainTooltip()?.propertyTransform({ key: "unknown", value: "1" }),
      ).toEqual({ key: "adapted", value: "x" });
    });

    test("formats location title on hover when declared in tooltipProperties", async () => {
      seed.main = [{ id: "title", title: "Location" }];
      await mountAsyncComponent(EodashMap);

      await expect.poll(() => mainTooltip()?.propertyTransform).toBeTruthy();
      expect(
        mainTooltip()?.propertyTransform({
          key: "title",
          value: "Brandenburg",
        }),
      ).toEqual({ key: "Location", value: "Brandenburg" });
    });
  });

  describe("buttons gating", () => {
    test("disables the toolbar buttons when nothing is selected", async () => {
      await mountAsyncComponent(EodashMap);

      await expect.poll(() => btnsCapture.props).toBeTruthy();
      expect(btnsCapture.props.exportMap).toBe(false);
      expect(btnsCapture.props.enableZoom).toBe(false);
    });

    test("forwards the toolbar flags once an indicator is selected", async () => {
      indicator.value = "collA";
      await mountAsyncComponent(EodashMap, {
        props: { btns: { enableExportMap: true } },
      });

      await expect.poll(() => btnsCapture.props).toBeTruthy();
      expect(btnsCapture.props.exportMap).toBe(true);
    });

    test.each([
      ["EPSG:3857", ["EPSG:3857", "globe"]],
      ["EPSG:3035", ["EPSG:3857", "globe", "EPSG:3035"]],
    ])(
      "offers the configured projections plus the collection's own (%s) once",
      async (collectionProjection, codes) => {
        indicator.value = "collA";
        availableMapProjection.value = collectionProjection;
        await mountAsyncComponent(EodashMap, {
          props: {
            projections: [
              { projection: "EPSG:3857", icon: "M1" },
              { projection: "globe", icon: "M0" },
            ],
          },
        });

        await expect.poll(() => btnsCapture.props).toBeTruthy();
        expect(Object.keys(btnsCapture.props.projectionOptions)).toEqual(codes);
        // the configured entry wins over the collection's own
        expect(btnsCapture.props.projectionOptions["EPSG:3857"].icon).toBe(
          "M1",
        );
      },
    );

    test("forwards geolocation once an indicator is selected", async () => {
      indicator.value = "collA";
      await mountAsyncComponent(EodashMap, {
        props: { btns: { enableGeolocation: true } },
      });

      await expect.poll(() => btnsCapture.props).toBeTruthy();
      expect(btnsCapture.props.enableGeolocation).toBe(true);
    });
  });

  describe("compare", () => {
    test("enables compare only with a selected compare stac", async () => {
      await mountAsyncComponent(EodashMap, {
        props: { enableCompare: true },
        initialState: { stac: { selectedCompareStac: { id: "c" } } },
      });

      await expect
        .poll(() => document.querySelector("eox-map-compare"))
        .toBeTruthy();
      expect(
        /** @type {any} */ (document.querySelector("eox-map-compare")).enabled,
      ).toBe("");
    });
  });
});
