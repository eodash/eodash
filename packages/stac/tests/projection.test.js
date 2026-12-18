import { describe, expect, test } from "vitest";
import {
  getProjection,
  getProjExtent,
  resolveTmsByProjection,
  tmsToTileGridOptions,
} from "../src/helpers/projection.js";
import {
  EOPF_ITEM_WITH_CODE,
  EOPF_ITEM_WITH_WKT,
  NZGD2000_WKT2,
  PARQUET_ITEM_WITH_PROJ4_DEF,
  UPS_NORTH_WKT2,
  UTM_28N_WKT1,
  UTM_33N_PROJJSON,
  UTM_33N_PROJJSON_USAGES,
  WMS_LINK_WITH_PROJ4_DEF,
} from "./projection.fixtures.js";

const ARCTIC = [-180, 60, 180, 90];
const UTM_33N_AREA = [12, 0, 18, 84];

describe("getProjection", () => {
  test("prefers the map projection eodash declares over the data's", () => {
    expect(
      getProjection({
        "eodash:mapProjection": "EPSG:3031",
        "proj:code": "EPSG:4326",
      }),
    ).toBe("EPSG:3031");
  });

  test("turns a WKT2 definition into one named by its code, with its area of use", () => {
    expect(
      getProjection({ "proj:code": "EPSG:5041", "proj:wkt2": UPS_NORTH_WKT2 }),
    ).toEqual({ name: "EPSG:5041", def: UPS_NORTH_WKT2, lonLatExtent: ARCTIC });
  });

  test("reads an EOPF item: code and WKT1 in its properties, no area of use", () => {
    expect(getProjection(EOPF_ITEM_WITH_WKT)).toEqual({
      name: "EPSG:32628",
      def: UTM_28N_WKT1,
      lonLatExtent: undefined,
    });
  });

  test("names a PROJJSON definition by its id where the code is null", () => {
    expect(
      getProjection({ "proj:code": null, "proj:projjson": UTM_33N_PROJJSON }),
    ).toEqual({
      name: "EPSG:32633",
      def: UTM_33N_PROJJSON,
      lonLatExtent: UTM_33N_AREA,
    });
  });

  test("reads an item's fields from its properties", () => {
    expect(getProjection(EOPF_ITEM_WITH_CODE)).toBe("EPSG:32637");
  });

  test("prefers a definition over a code, which would be looked up online", () => {
    expect(getProjection(PARQUET_ITEM_WITH_PROJ4_DEF)).toBe(
      PARQUET_ITEM_WITH_PROJ4_DEF.properties["eodash:proj4_def"],
    );
  });

  test("still reads the older fields catalogs carry", () => {
    // a collection with the removed `proj:epsg`
    expect(getProjection({ "proj:epsg": 3031 })).toBe(3031);
    expect(getProjection(WMS_LINK_WITH_PROJ4_DEF)).toBe(
      WMS_LINK_WITH_PROJ4_DEF["eodash:proj4_def"],
    );
  });
});

describe("getProjExtent", () => {
  test("reads a WKT2 BBOX, which lists the latitudes first", () => {
    expect(getProjExtent(UPS_NORTH_WKT2)).toEqual(ARCTIC);
  });

  test("reads a PROJJSON bbox", () => {
    expect(getProjExtent(UTM_33N_PROJJSON)).toEqual(UTM_33N_AREA);
  });

  test("reads the first area of use of a PROJJSON with several", () => {
    expect(getProjExtent(UTM_33N_PROJJSON_USAGES)).toEqual(UTM_33N_AREA);
  });

  test("finds none for an area across the antimeridian, which no single lon/lat extent holds", () => {
    expect(getProjExtent(NZGD2000_WKT2)).toBeUndefined();
  });

  test("finds none in a proj4 string or a WKT1 definition", () => {
    expect(getProjExtent("+proj=utm +zone=33 +datum=WGS84")).toBeUndefined();
    expect(getProjExtent(UTM_28N_WKT1)).toBeUndefined();
  });
});

describe("resolveTmsByProjection", () => {
  const customRegistry = {
    WebMercatorQuad: {
      id: "WebMercatorQuad",
      crs: "http://www.opengis.net/def/crs/EPSG/0/3857",
    },
    WGS1984Quad: {
      id: "WGS1984Quad",
      crs: "http://www.opengis.net/def/crs/EPSG/0/4326",
    },
    LAEA: {
      id: "LAEA",
      crs: "urn:ogc:def:crs:EPSG::3035",
    },
  };

  test("matches by EPSG code", () => {
    expect(resolveTmsByProjection("EPSG:3857", customRegistry).id).toBe(
      "WebMercatorQuad",
    );
    expect(resolveTmsByProjection("EPSG:4326", customRegistry).id).toBe(
      "WGS1984Quad",
    );
    expect(resolveTmsByProjection("EPSG:3035", customRegistry).id).toBe("LAEA");
  });

  test("matches by full URI or URN parts", () => {
    expect(resolveTmsByProjection("3857", customRegistry).id).toBe(
      "WebMercatorQuad",
    );
    expect(resolveTmsByProjection("4326", customRegistry).id).toBe(
      "WGS1984Quad",
    );
  });

  test("returns undefined for no match", () => {
    expect(
      resolveTmsByProjection("EPSG:32632", customRegistry),
    ).toBeUndefined();
  });

  test("returns undefined for missing input", () => {
    // @ts-expect-error - testing invalid null input
    expect(resolveTmsByProjection(null, customRegistry)).toBeUndefined();
    expect(resolveTmsByProjection("EPSG:3857", null)).toBeUndefined();
  });
});

describe("tmsToTileGridOptions", () => {
  const tms = {
    id: "WebMercatorQuad",
    crs: "http://www.opengis.net/def/crs/EPSG/0/3857",
    orderedAxes: ["X", "Y"],
    tileMatrices: [
      {
        id: "0",
        cellSize: 156543.03392804097,
        pointOfOrigin: [-20037508.3427892, 20037508.3427892],
        matrixWidth: 1,
        matrixHeight: 1,
        tileWidth: 256,
        tileHeight: 256,
      },
      {
        id: "1",
        cellSize: 78271.51696402048,
        pointOfOrigin: [-20037508.3427892, 20037508.3427892],
        matrixWidth: 2,
        matrixHeight: 2,
        tileWidth: 256,
        tileHeight: 256,
      },
    ],
  };

  test("converts basic TMS to tile grid options", () => {
    const options = tmsToTileGridOptions(tms, [256, 256]);
    expect(options.origin).toEqual([-20037508.3427892, 20037508.3427892]);
    expect(options.resolutions).toHaveLength(2);
    expect(options.matrixIds).toEqual(["0", "1"]);
    expect(options.tileSize).toEqual([256, 256]);
  });

  test("handles targetTileSize for upscaling", () => {
    const options = tmsToTileGridOptions(tms, [512, 512]);
    expect(options.tileSize).toEqual([512, 512]);
    // Resolutions should be halved if tile size is doubled
    expect(options.resolutions[0]).toBeCloseTo(
      tms.tileMatrices[0].cellSize / 2,
    );
  });

  test("handles orderedAxes NE (swaps origin)", () => {
    const neTms = {
      ...tms,
      orderedAxes: ["N", "E"],
      tileMatrices: [
        {
          ...tms.tileMatrices[0],
          pointOfOrigin: [10, 20], // N=10, E=20
        },
      ],
    };
    const options = tmsToTileGridOptions(neTms);
    // Origin should be [E, N] = [20, 10]
    expect(options.origin).toEqual([20, 10]);
  });
});
