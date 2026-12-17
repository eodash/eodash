import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import "@eox/map";
import "@eox/map/src/plugins/globe";
import registerProjectionDefinition from "@eox/map/src/helpers/register-projection";
import {
  assignGlobeBaseLayers,
  BASE_LAYERS_GROUP,
  restoreBaseLayers2D,
  updateIndicatorLayers,
  zoomToCollection,
} from "@/eodashSTAC/layers";
import { useSTAcStore } from "@/store/stac";
import { isGlobe } from "@/store/states";
import { hasRestoredView, shouldZoomToExtent } from "@/utils/states";
import { stacCollection } from "../../support/fixtures";

// South polar stereographic, the projection an Antarctic collection declares.
const POLAR = "EPSG:3031";
registerProjectionDefinition(
  POLAR,
  "+proj=stere +lat_0=-90 +lat_ts=-71 +lon_0=0 +k=1 +x_0=0 +y_0=0 " +
    "+datum=WGS84 +units=m +no_defs",
);

const ANTARCTICA = [-180, -90, 180, -60];
const GLOBE_TIMEOUT = 5000;

// North UPS with its area, where the south pole has no position.
const ARCTIC = "EPSG:5041";
const ARCTIC_AREA = [-14440759.35, -14440759.35, 18440759.35, 18440759.35];
registerProjectionDefinition(
  ARCTIC,
  "+proj=stere +lat_0=90 +lat_ts=90 +lon_0=0 +k=0.994 +x_0=2000000 " +
    "+y_0=2000000 +datum=WGS84 +units=m +no_defs",
  ARCTIC_AREA,
);

/**
 * A map stub standing in for eox-map: `zoomToCollection` only reads the view
 * projection and its extent, and writes `zoomExtent`.
 * @param {{ id?: string, projection?: string, extent?: number[] | null }} [opts]
 */
const mapWith = ({
  id = "main",
  projection = "EPSG:3857",
  extent = null,
} = {}) => ({
  id,
  OLprojection: projection,
  map: {
    getView: () => ({ getProjection: () => ({ getExtent: () => extent }) }),
  },
  zoomExtent: undefined,
});

/** @param {number[]} bbox */
const collection = (bbox) => ({ extent: { spatial: { bbox: [bbox] } } });

describe("zoomToCollection", () => {
  beforeEach(() => {
    shouldZoomToExtent.value = true;
    hasRestoredView.value = false;
    useSTAcStore().selectedItem = undefined;
  });

  test("fits a collection bbox transformed into the view projection", () => {
    const map = mapWith();

    zoomToCollection(map, collection([-10, 40, 10, 50]));

    expect(map.zoomExtent).toBeDefined();
    const [minX, minY, maxX, maxY] = map.zoomExtent;
    // Raw EPSG:3857 x-extent is [-1113195, 1113195], padded by 75% of width (2.5x total width)
    expect(minX).toBeCloseTo(-2782987, 0);
    expect(maxX).toBeCloseTo(2782987, 0);
    expect(minY).toBeLessThan(maxY);
  });

  test("fits a polar bbox by its curved edges, not only its corners", () => {
    const map = mapWith({ projection: POLAR });

    zoomToCollection(map, collection(ANTARCTICA));

    // the corners alone collapse the cap to a line
    const [minX, minY, maxX, maxY] = map.zoomExtent;
    expect(maxX - minX).toBeGreaterThan(1e6);
    expect(maxY - minY).toBeGreaterThan(1e6);
  });

  test("fits the projection's area for a bbox the view cannot show", () => {
    const map = mapWith({ projection: ARCTIC, extent: ARCTIC_AREA });

    zoomToCollection(map, collection([-180, -90, 180, 90]));

    // the south pole has no position in the Arctic view
    const [minX, minY, maxX, maxY] = map.zoomExtent;
    expect([minY, maxY]).toEqual([ARCTIC_AREA[1], ARCTIC_AREA[3]]);
    expect((minX + maxX) / 2).toBeCloseTo(2e6, 0);
  });

  test("gives a restored view precedence, once", () => {
    hasRestoredView.value = true;
    const map = mapWith();

    zoomToCollection(map, collection(ANTARCTICA));
    expect(map.zoomExtent).toBeUndefined();

    // the link positioned the map for the collection it named; the next zooms
    zoomToCollection(map, collection(ANTARCTICA));
    expect(map.zoomExtent).toBeDefined();
  });

  describe("leaves the view where it is", () => {
    /** @param {ReturnType<typeof mapWith>} map */
    const stays = (map) => {
      zoomToCollection(map, collection(ANTARCTICA));
      expect(map.zoomExtent).toBeUndefined();
    };

    test("when the template does not zoom to the extent", () => {
      shouldZoomToExtent.value = false;
      stays(mapWith());
    });

    test("on the compare map", () => {
      stays(mapWith({ id: "compare" }));
    });

    test("while a selected item holds the fit the catalog gave it", () => {
      useSTAcStore().selectedItem = { id: "item" };
      stays(mapWith());
    });

    test("for a collection that declares no extent", () => {
      const map = mapWith();

      zoomToCollection(map, {});

      expect(map.zoomExtent).toBeUndefined();
    });
  });
});

// A base layer in a polar projection covers part of the globe and leaves the
// rest white, so the globe swaps it for one in a world projection.
describe("globe base layers", () => {
  const ORTHO = {
    name: "ORTHO:680500",
    def: "+proj=ortho +lat_0=90 +lon_0=0 +x_0=0 +y_0=0 +ellps=WGS84 +units=m +no_defs",
    extent: [-6422528, -6422528, 6422528, 6422528],
  };
  registerProjectionDefinition(ORTHO.name, ORTHO.def, ORTHO.extent);

  const WORLD_ID = "world";
  const POLAR_ID = "polar";

  /** @param {boolean} worldVisible */
  const baseLayers = (worldVisible) => [
    {
      type: "Tile",
      visible: worldVisible,
      properties: { id: WORLD_ID },
      source: { type: "XYZ", url: "https://tiles.test/{z}/{y}/{x}.png" },
    },
    {
      type: "Tile",
      visible: !worldVisible,
      properties: { id: POLAR_ID },
      source: {
        type: "TileWMS",
        url: "https://wms.test/wms",
        projection: ORTHO.name,
        params: { LAYERS: "terrain" },
      },
    },
  ];

  /** @type {any} */
  let map;

  const baseIds = (m = map) =>
    m.layers
      .find(
        (/** @type {any} */ group) =>
          group.properties?.id === BASE_LAYERS_GROUP,
      )
      .layers.map((/** @type {any} */ layer) => layer.properties.id);

  /** @param {string} id */
  const shows = (id) => map.getLayerById(id).getVisible();

  beforeEach(() => {
    map = document.createElement("eox-map");
    map.id = "main";
    document.body.append(map);
    map.layers = [
      {
        type: "Group",
        properties: { id: BASE_LAYERS_GROUP },
        layers: baseLayers(false),
      },
    ];
  });

  afterEach(() => {
    isGlobe.value = false;
    map.remove();
  });

  test("entering drops the polar base layer and shows the world one", async () => {
    await assignGlobeBaseLayers(map);

    expect(baseIds()).toEqual([WORLD_ID]);
    expect(shows(WORLD_ID)).toBe(true);
  });

  test("leaving brings the polar base layer back as the visible one", async () => {
    await assignGlobeBaseLayers(map);
    await restoreBaseLayers2D(map);

    expect(baseIds()).toEqual([WORLD_ID, POLAR_ID]);
    expect(shows(POLAR_ID)).toBe(true);
    expect(shows(WORLD_ID)).toBe(false);
  });

  test("a base layer picked in the layer control survives the round trip", async () => {
    map.getLayerById(POLAR_ID).setVisible(false);
    map.getLayerById(WORLD_ID).setVisible(true);

    await assignGlobeBaseLayers(map);
    await restoreBaseLayers2D(map);

    expect(shows(WORLD_ID)).toBe(true);
    expect(shows(POLAR_ID)).toBe(false);
  });

  test("each map gets its own base layers back, e.g. main and compare", async () => {
    const compare = /** @type {any} */ (document.createElement("eox-map"));
    document.body.append(compare);
    compare.layers = [
      {
        type: "Group",
        properties: { id: BASE_LAYERS_GROUP },
        layers: [baseLayers(true)[0]],
      },
    ];

    await assignGlobeBaseLayers(map);
    await assignGlobeBaseLayers(compare);
    await restoreBaseLayers2D(map);
    await restoreBaseLayers2D(compare);

    expect([baseIds(), baseIds(compare)]).toEqual([
      [WORLD_ID, POLAR_ID],
      [WORLD_ID],
    ]);
    compare.remove();
  });

  test("a map given a collection follows 3D: enters without the polar base layer, leaves with it", async () => {
    isGlobe.value = true;
    const arctic = stacCollection({
      id: "arctic",
      links: [
        {
          rel: "xyz",
          href: "https://tiles.test/{z}/{y}/{x}.png",
          type: "image/png",
          id: WORLD_ID,
          roles: ["baselayer", "invisible"],
        },
        {
          rel: "wms",
          href: "https://wms.test/wms",
          type: "image/png",
          id: POLAR_ID,
          roles: ["baselayer", "visible"],
          "wms:layers": "terrain",
          "eodash:proj4_def": ORTHO,
        },
      ],
    });

    // a hidden map, e.g. compare, misses the 3D switch and follows `isGlobe` here
    await updateIndicatorLayers(map, { readers: [], stac: arctic });

    expect(baseIds()).toHaveLength(1);
    expect(baseIds()[0]).toContain(WORLD_ID);
    await expect
      .poll(() => map.globeEnabled, { timeout: GLOBE_TIMEOUT })
      .toBe(true);

    // the teardown waits for an exit flight the unsized test map never finishes
    const disable = vi.spyOn(window.eoxMapGlobe, "disable");
    isGlobe.value = false;
    await updateIndicatorLayers(map, { readers: [], stac: arctic });

    expect(baseIds()).toHaveLength(2);
    await expect.poll(() => disable).toHaveBeenCalledWith(map);
    disable.mockRestore();
  });
});

describe("observationPointThemes", () => {
  test("stores custom themes passed to stacStore.init", () => {
    const store = useSTAcStore();
    const customThemes = {
      "Climate Change & Tourism": {
        color: "#80510A",
        icon: "M17.47,8.67H19V23H17.47V12.6Z",
      },
    };

    store.init("https://example.com/stac", undefined, false, customThemes);

    expect(store.observationPointThemes).toEqual(customThemes);
  });
});
