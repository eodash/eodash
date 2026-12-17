/*
 * eodashSTAC helpers that utilizes the app states or actions
 */
import { changeMapProjection, registerProjection } from "@/store/actions";
import log from "loglevel";
import { getProjection, getProjectionCode } from "@eodash/stac/helpers";
import {
  availableMapProjection,
  isGlobe,
  mapEl,
  mapProjection,
} from "@/store/states";

/**
 * Updates map projection from a collection's spatial metadata.
 * @param {import("@eodash/stac").STACCollection} [STAcCollection] - STAC collection
 */
export const setMapProjFromCol = async (STAcCollection) => {
  const projection = getProjection(STAcCollection);
  await registerProjection(projection);
  availableMapProjection.value = getProjectionCode(projection) || "";
  // compared with the map, as a template switch mounts a new one in EPSG:3857
  if (!isGlobe.value && mapEl.value?.OLprojection !== mapProjection.value) {
    log.debug("Changing map projection to", mapProjection.value);
    await changeMapProjection(mapProjection.value);
  }
};

/**
 * Registers each projection once. A code counts as registered only after its
 * definition is fetched, so duplicates left in the list would each fetch it.
 *
 * @param {import("@eodash/stac").Projection[]} projections
 */
export const registerProjections = async (projections) => {
  const byCode = new Map(
    projections.map((projection) => [
      getProjectionCode(projection),
      projection,
    ]),
  );
  await Promise.all([...byCode.values()].map(registerProjection));
};
