// Projection definitions as catalogs carry them in `proj:wkt2` and `proj:projjson`.
// Each one parses in proj4.

/** EPSG:5041 as the EPSG registry writes it in WKT2, area of use north of 60°N. */
export const UPS_NORTH_WKT2 =
  'PROJCRS["WGS 84 / UPS North (E,N)",BASEGEOGCRS["WGS 84",DATUM["World Geodetic System 1984",' +
  'ELLIPSOID["WGS 84",6378137,298.257223563,LENGTHUNIT["metre",1]]],PRIMEM["Greenwich",0,' +
  'ANGLEUNIT["degree",0.0174532925199433]]],CONVERSION["Universal Polar Stereographic North",' +
  'METHOD["Polar Stereographic (variant A)",ID["EPSG",9810]],PARAMETER["Latitude of natural origin",90,' +
  'ANGLEUNIT["degree",0.0174532925199433]],PARAMETER["Longitude of natural origin",0,' +
  'ANGLEUNIT["degree",0.0174532925199433]],PARAMETER["Scale factor at natural origin",0.994,' +
  'SCALEUNIT["unity",1]],PARAMETER["False easting",2000000,LENGTHUNIT["metre",1]],' +
  'PARAMETER["False northing",2000000,LENGTHUNIT["metre",1]]],CS[Cartesian,2],' +
  'AXIS["(E)",south,MERIDIAN[90,ANGLEUNIT["degree",0.0174532925199433]],ORDER[1],LENGTHUNIT["metre",1]],' +
  'AXIS["(N)",south,MERIDIAN[180,ANGLEUNIT["degree",0.0174532925199433]],ORDER[2],LENGTHUNIT["metre",1]],' +
  'USAGE[SCOPE["Military mapping by NATO."],' +
  'AREA["Northern hemisphere - north of 60°N onshore and offshore, including Arctic."],' +
  'BBOX[60,-180,90,180]],ID["EPSG",5041]]';

/** EPSG:4167 in WKT2, whose area of use crosses the antimeridian (160.6°E to 171.2°W). */
export const NZGD2000_WKT2 =
  'GEOGCRS["NZGD2000",DATUM["New Zealand Geodetic Datum 2000",ELLIPSOID["GRS 1980",6378137,' +
  '298.257222101,LENGTHUNIT["metre",1]]],PRIMEM["Greenwich",0,ANGLEUNIT["degree",0.0174532925199433]],' +
  'CS[ellipsoidal,2],AXIS["geodetic latitude (Lat)",north,ORDER[1],ANGLEUNIT["degree",0.0174532925199433]],' +
  'AXIS["geodetic longitude (Lon)",east,ORDER[2],ANGLEUNIT["degree",0.0174532925199433]],' +
  'USAGE[SCOPE["Horizontal component of 3D system."],AREA["New Zealand - onshore and offshore."],' +
  'BBOX[-55.95,160.6,-25.88,-171.2]],ID["EPSG",4167]]';

/**
 * EPSG:32628 in WKT1, the way EOPF Sentinel-2 items carry it in `proj:wkt2`:
 * no area of use.
 */
export const UTM_28N_WKT1 =
  'PROJCS["WGS 84 / UTM zone 28N",GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,' +
  '298.257223563,AUTHORITY["EPSG","7030"]],AUTHORITY["EPSG","6326"]],PRIMEM["Greenwich",0,' +
  'AUTHORITY["EPSG","8901"]],UNIT["degree",0.0174532925199433,AUTHORITY["EPSG","9122"]],' +
  'AUTHORITY["EPSG","4326"]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],' +
  'PARAMETER["central_meridian",-15],PARAMETER["scale_factor",0.9996],PARAMETER["false_easting",500000],' +
  'PARAMETER["false_northing",0],UNIT["metre",1,AUTHORITY["EPSG","9001"]],AXIS["Easting",EAST],' +
  'AXIS["Northing",NORTH],AUTHORITY["EPSG","32628"]]';

const UTM_33N_AREA = {
  south_latitude: 0,
  west_longitude: 12,
  north_latitude: 84,
  east_longitude: 18,
};

/** EPSG:32633 as PROJ writes it in PROJJSON, a single area of use at the top level. */
export const UTM_33N_PROJJSON = {
  $schema: "https://proj.org/schemas/v0.7/projjson.schema.json",
  type: "ProjectedCRS",
  name: "WGS 84 / UTM zone 33N",
  base_crs: {
    name: "WGS 84",
    datum: {
      type: "GeodeticReferenceFrame",
      name: "World Geodetic System 1984",
      ellipsoid: {
        name: "WGS 84",
        semi_major_axis: 6378137,
        inverse_flattening: 298.257223563,
      },
    },
    coordinate_system: {
      subtype: "ellipsoidal",
      axis: [
        {
          name: "Geodetic latitude",
          abbreviation: "Lat",
          direction: "north",
          unit: "degree",
        },
        {
          name: "Geodetic longitude",
          abbreviation: "Lon",
          direction: "east",
          unit: "degree",
        },
      ],
    },
    id: { authority: "EPSG", code: 4326 },
  },
  conversion: {
    name: "UTM zone 33N",
    method: {
      name: "Transverse Mercator",
      id: { authority: "EPSG", code: 9807 },
    },
    parameters: [
      { name: "Latitude of natural origin", value: 0, unit: "degree" },
      { name: "Longitude of natural origin", value: 15, unit: "degree" },
      { name: "Scale factor at natural origin", value: 0.9996, unit: "unity" },
      { name: "False easting", value: 500000, unit: "metre" },
      { name: "False northing", value: 0, unit: "metre" },
    ],
  },
  coordinate_system: {
    subtype: "Cartesian",
    axis: [
      { name: "Easting", abbreviation: "E", direction: "east", unit: "metre" },
      {
        name: "Northing",
        abbreviation: "N",
        direction: "north",
        unit: "metre",
      },
    ],
  },
  scope: "Navigation and medium accuracy spatial referencing.",
  area: "Between 12°E and 18°E, northern hemisphere between equator and 84°N, onshore and offshore.",
  bbox: UTM_33N_AREA,
  id: { authority: "EPSG", code: 32633 },
};

/** An EOPF `sentinel-2-l2a-new` item: code and WKT1 in its properties, a code on its asset. */
export const EOPF_ITEM_WITH_WKT = {
  type: "Feature",
  stac_version: "1.0.0",
  id: "S2B_MSIL2A_20261217T122529_N0513_R009_T28VFK_20261217T145352",
  properties: {
    datetime: "2026-12-17T12:25:29Z",
    "proj:bbox": [600000.0, 6390240.0, 709800.0, 6500040.0],
    "proj:code": "EPSG:32628",
    "proj:wkt2": UTM_28N_WKT1,
  },
  assets: {
    reflectance: {
      href: "https://example.test/reflectance.zarr",
      "proj:code": "EPSG:32628",
      "proj:shape": [10980, 10980],
    },
  },
  links: [],
};

/** An EOPF `sentinel-2-l2a` item: only a code in its properties. */
export const EOPF_ITEM_WITH_CODE = {
  type: "Feature",
  stac_version: "1.0.0",
  id: "S2B_MSIL2A_20260930T094029_N0513_R036_T37WEU_20260930T133458",
  properties: {
    datetime: "2026-09-30T09:40:29Z",
    "proj:bbox": [499980.0, 7790220.0, 609780.0, 7900020.0],
    "proj:code": "EPSG:32637",
  },
  assets: {},
  links: [],
};

/**
 * An eodashboard `ADD_Melt_Duration` item as the GeoParquet mirror rebuilds it, extra columns in
 * its properties: an invalid `proj:code` (WGS 84 lon/lat is `OGC:CRS84`) next to a definition.
 */
export const PARQUET_ITEM_WITH_PROJ4_DEF = {
  type: "Feature",
  stac_version: "1.1.0",
  id: "ad3e1260-0e43-44c4-ada4-a1c0d77b3168",
  collection: "ADD_Melt_Duration",
  bbox: [-179.9999, -88.99274, 179.9025, -56.0542],
  properties: {
    datetime: "2021-01-01T00:00:00Z",
    "proj:code": "EPSG:84",
    "proj:bbox": [-179.9999, -88.99274, 179.9025, -56.0542],
    "eodash:proj4_def": {
      name: "EPSG:3031",
      def: "+proj=stere +lat_0=-90 +lat_ts=-71 +lon_0=0 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs +type=crs",
    },
  },
  assets: {},
  links: [],
};

/** A WMS link with eodash's own proj4 definition, the older way to declare one. */
export const WMS_LINK_WITH_PROJ4_DEF = {
  rel: "wms",
  href: "https://example.test/wms",
  type: "image/png",
  "wms:layers": ["sea_ice"],
  "eodash:proj4_def": {
    name: "EPSG:3413",
    def: "+proj=stere +lat_0=90 +lat_ts=70 +lon_0=-45 +k=1 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs",
  },
};

const { scope, area, bbox, ...UTM_33N_CRS } = UTM_33N_PROJJSON;
/** The same CRS with more than one area of use, which PROJ lists under `usages`. */
export const UTM_33N_PROJJSON_USAGES = {
  ...UTM_33N_CRS,
  usages: [
    { scope, area, bbox },
    {
      scope: "Engineering survey, topographic mapping.",
      area: "Austria - between 12°E and 18°E.",
      bbox: {
        south_latitude: 46.4,
        west_longitude: 12,
        north_latitude: 49.02,
        east_longitude: 17.17,
      },
    },
  ],
};
