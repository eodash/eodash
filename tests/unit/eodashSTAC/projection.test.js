import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import "@eox/map";
import {
  registerProjections,
  setMapProjFromCol,
} from "@/eodashSTAC/projection";
import { UTM_28N_WKT1 } from "../../../packages/stac/tests/projection.fixtures.js";
import {
  availableMapProjection,
  isGlobe,
  mapEl,
  mapProjection,
} from "@/store/states";
import { stacCollection } from "../../support/fixtures";

// South polar stereographic. The definition form registers through proj4
// locally; a bare code would send the lookup to epsg.io.
const POLAR = {
  name: "EPSG:3031",
  def:
    "+proj=stere +lat_0=-90 +lat_ts=-71 +lon_0=0 +k=1 +x_0=0 +y_0=0 " +
    "+datum=WGS84 +units=m +no_defs",
};

// Picking a collection in 3D used to write a 2D projection to eox-map, which
// left the globe while eodash still showed 3D.
describe("setMapProjFromCol in 3D", () => {
  /** @type {any} */
  let map;

  beforeEach(() => {
    map = document.createElement("eox-map");
    map.id = "main";
    document.body.append(map);
    mapEl.value = map;
    isGlobe.value = true;
    availableMapProjection.value = "";
  });

  afterEach(() => {
    isGlobe.value = false;
    mapEl.value = null;
    map.remove();
  });

  test("a collection with its own projection keeps the globe and is remembered for leaving it", async () => {
    await setMapProjFromCol(stacCollection({ "eodash:mapProjection": POLAR }));

    expect(map.getAttribute("projection")).toBeNull();
    expect(map.map.getView().getProjection().getCode()).toBe("EPSG:3857");
    expect(availableMapProjection.value).toBe(POLAR.name);
  });

  test("a collection without a projection keeps the globe", async () => {
    availableMapProjection.value = POLAR.name;

    await setMapProjFromCol(stacCollection());

    expect(map.getAttribute("projection")).toBeNull();
    expect(availableMapProjection.value).toBe("");
  });
});

// An EOPF item brings its CRS as a definition, its asset only the code.
describe("registerProjections", () => {
  test("registers a definition rather than looking its bare code up online", async () => {
    const lookup = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("no network in this test"));

    try {
      await registerProjections([
        { name: "EPSG:32628", def: UTM_28N_WKT1 },
        "EPSG:32628",
      ]);
      expect(lookup).not.toHaveBeenCalled();
    } finally {
      lookup.mockRestore();
    }
  });
});

describe("setMapProjFromCol in 2D", () => {
  /** @type {any} */
  let map;

  afterEach(() => {
    mapProjection.value = "";
    mapEl.value = null;
    map.remove();
  });

  test("applies the kept pick to a new map, e.g. after a template switch", async () => {
    map = document.createElement("eox-map");
    document.body.append(map);
    mapEl.value = map;
    mapProjection.value = "EPSG:4326";

    await setMapProjFromCol(stacCollection());

    expect(map.map.getView().getProjection().getCode()).toBe("EPSG:4326");
  });
});
