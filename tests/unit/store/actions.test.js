import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import "@eox/map";
import "@eox/map/src/plugins/globe";
import registerProjectionDefinition from "@eox/map/src/helpers/register-projection";
import { selectMapProjection } from "@/store/actions";
import { useSTAcStore } from "@/store/stac";
import { isGlobe, mapCompareEl, mapEl } from "@/store/states";

const POLAR = "EPSG:3031";
registerProjectionDefinition(
  POLAR,
  "+proj=stere +lat_0=-90 +lat_ts=-71 +lon_0=0 +k=1 +x_0=0 +y_0=0 " +
    "+datum=WGS84 +units=m +no_defs",
);

/** @param {string} id */
const createMap = (id) => {
  /** @type {any} */
  const map = document.createElement("eox-map");
  map.id = id;
  document.body.append(map);
  return map;
};

/** @param {any} map */
const projectionOf = (map) => map.map.getView().getProjection().getCode();

// Leaving 3D only: entering is eox-map's, which builds and tests the globe.
// The unsized test maps never render, so the exit's wait for the 2D view never
// resolves; the calls are not awaited and the switch is polled instead.
describe("selectMapProjection, leaving 3D", () => {
  /** @type {any} */
  let map;
  /** @type {any} */
  let compare;

  beforeEach(() => {
    map = createMap("main");
    compare = createMap("compare");
    mapEl.value = map;
    mapCompareEl.value = compare;
    isGlobe.value = true;
  });

  afterEach(() => {
    isGlobe.value = false;
    useSTAcStore().selectedCompareStac = null;
    mapEl.value = null;
    mapCompareEl.value = null;
    map.remove();
    compare.remove();
  });

  test("leaves both maps into the picked projection, as compare shares the view", async () => {
    selectMapProjection(POLAR);

    await expect
      .poll(() => [map, compare].map(projectionOf))
      .toEqual([POLAR, POLAR]);
  });

  test("takes a closed compare map off the globe too", async () => {
    // a compare map still on the globe after compare was closed
    compare.projection = "globe";
    await expect.poll(() => compare.globeEnabled).toBe(true);
    const disable = vi.spyOn(window.eoxMapGlobe, "disable");

    selectMapProjection(POLAR);

    // the teardown waits for an exit flight the unsized test map never finishes
    await expect.poll(() => disable).toHaveBeenCalledWith(compare);
    disable.mockRestore();
  });
});
