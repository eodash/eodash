/*
 * eodashSTAC helpers that utilizes the app states or actions
 */
import { changeMapProjection, registerProjection } from "@/store/actions";
import log from "loglevel";
import { getProjection, getProjectionCode } from "@eodash/stac/helpers";
import { availableMapProjection, isGlobe, mapProjection } from "@/store/states";

/**
 * Updates map projection from a collection's spatial metadata.
 * @param {import("@eodash/stac").STACCollection} [STAcCollection] - STAC collection
 */
export const setMapProjFromCol = async (STAcCollection) => {
  const projection = getProjection(STAcCollection);
  await registerProjection(projection);
  const previous = mapProjection.value;
  availableMapProjection.value = getProjectionCode(projection) || "";
  // a user's pick keeps mapProjection unchanged; the globe re-applies it on exit
  if (!isGlobe.value && mapProjection.value !== previous) {
    log.debug("Changing map projection", previous, mapProjection.value);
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
