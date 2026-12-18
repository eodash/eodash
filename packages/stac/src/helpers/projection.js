/**
 * Standardizes a projection input into a string identifier.
 * Supports EPSG numbers, raw strings, or projection objects.
 *
 * @param {import("../types").Projection} [projection]
 * @returns {string}
 */
export const getProjectionCode = (projection) => {
  let code = projection;
  switch (typeof projection) {
    case "number":
      code = `EPSG:${projection}`;
      break;
    case "string":
      code = projection;
      break;
    case "object":
      code = projection?.name;
  }
  return /** @type {string} */ (code);
};

/**
 * Extracts the projection from a STAC collection, item, link, or asset: `eodash:mapProjection`,
 * then the definitions `eodash:proj4_def` and `proj:wkt2` or `proj:projjson` (named by
 * `proj:code`), then `proj:code` and `proj:epsg`.
 *
 * @param {import("../types").STACCollection | import("../types").STACItem | import("../types").STACAsset | import("../types").STACLink | Record<string, any> | undefined | null} [source]
 * @returns {import("../types").Projection | undefined}
 */
export const getProjection = (source) => {
  if (source?.["eodash:mapProjection"]) return source["eodash:mapProjection"];
  /** @param {string} key */
  const field = (key) => source?.[key] ?? source?.properties?.[key];
  // a definition registers offline, where a bare code is looked up online
  if (field("eodash:proj4_def")) return field("eodash:proj4_def");
  const code = field("proj:code");
  const def = field("proj:wkt2") || field("proj:projjson");
  if (def) {
    return {
      name: code || getDefinitionName(def),
      def,
      lonLatExtent: getProjExtent(def),
    };
  }
  return code || field("proj:epsg") || undefined;
};

/**
 * Reads the area of use of a WKT2 (`BBOX[south, west, north, east]`) or PROJJSON
 * (`bbox`, else the first usage's) definition. proj4 strings carry none.
 *
 * @param {string | import("../types").PROJJSON} [def]
 * @returns {number[] | undefined} `[west, south, east, north]` in EPSG:4326
 */
export const getProjExtent = (def) => {
  let extent;
  if (typeof def === "string") {
    const bbox = def
      .match(/BBOX\[([^\]]+)\]/)?.[1]
      .split(",")
      .map(Number);
    extent = bbox && [bbox[1], bbox[0], bbox[3], bbox[2]];
  } else {
    const bbox = def?.bbox ?? def?.usages?.[0]?.bbox;
    extent = bbox && [
      bbox.west_longitude,
      bbox.south_latitude,
      bbox.east_longitude,
      bbox.north_latitude,
    ];
  }
  // an area across the antimeridian has no single lon/lat extent
  return extent && extent[0] <= extent[2] ? extent : undefined;
};

/**
 * Resolves a TileMatrixSet definition by projection code.
 * @param {string} projectionCode - e.g. "EPSG:3857"
 * @param {Record<string, any> | null} customRegistry - registry with tileset to definition mappings
 * @returns {Record<string, any> | undefined}
 */
export function resolveTmsByProjection(projectionCode, customRegistry) {
  if (!projectionCode || !customRegistry) return undefined;
  const code = projectionCode.toUpperCase();

  const tmsEntries = Object.values(customRegistry);

  for (const tms of tmsEntries) {
    const crs = tms.crs || "";
    if (
      crs.includes(code) ||
      (code.startsWith("EPSG:") &&
        (crs.endsWith(`/${code.split(":")[1]}`) ||
          crs.includes(`::${code.split(":")[1]}`)))
    ) {
      return tms;
    }
  }
  return undefined;
}

/**
 * Converts a OGC TileMatrixSet definition to OpenLayers TileGrid options.
 * @param {Record<string, any>} tms - The TileMatrixSet JSON definition
 * @param {[number, number]} [targetTileSize] - Optional target tile size for upscaling
 * @returns {Record<string, any>}
 */
export function tmsToTileGridOptions(tms, targetTileSize = [512, 512]) {
  if (!tms?.tileMatrices?.length) {
    return {};
  }
  const firstMatrix = tms.tileMatrices[0];
  let origin = firstMatrix.pointOfOrigin;
  let resolutions = tms.tileMatrices.map((/** @type {any} */ m) => m.cellSize);
  const matrixIds = tms.tileMatrices.map((/** @type {any} */ m) => m.id);
  const originalTileWidth = firstMatrix.tileWidth;
  const originalTileHeight = firstMatrix.tileHeight;

  const isNE = ["N", "Lat", "Y"].includes(tms.orderedAxes?.[0]);
  if (isNE) {
    // Swap origin to [E, N] for OpenLayers
    origin = [origin[1], origin[0]];
  }

  let tileSize = [originalTileWidth, originalTileHeight];

  if (targetTileSize) {
    const scale = targetTileSize[0] / originalTileWidth;
    resolutions = resolutions.map((/** @type {any} */ r) => r / scale);
    tileSize = targetTileSize;
  }

  const sizeX =
    firstMatrix.matrixWidth * originalTileWidth * firstMatrix.cellSize;
  const sizeY =
    firstMatrix.matrixHeight * originalTileHeight * firstMatrix.cellSize;

  // Assumes topLeft origin and Y increases upwards
  const extent = [origin[0], origin[1] - sizeY, origin[0] + sizeX, origin[1]];

  return {
    origin,
    resolutions,
    matrixIds,
    tileSize,
    extent,
  };
}

/**
 * Names a definition without `proj:code`: the PROJJSON id or name, else the
 * first quoted name of the WKT.
 *
 * @param {string | import("../types").PROJJSON} def
 * @returns {string}
 */
function getDefinitionName(def) {
  if (typeof def !== "string") {
    return def.id ? `${def.id.authority}:${def.id.code}` : def.name;
  }
  return def.match(/"([^"]+)"/)?.[1] ?? "";
}
