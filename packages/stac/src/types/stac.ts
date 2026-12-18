/**
 * The STAC documents eodash reads: the baseline carrying the extensions and
 * custom fields it understands.
 */

import type {
  BaseAsset,
  BaseCatalog,
  BaseCollection,
  BaseItem,
  BaseLink,
} from "./stac-base";

/** Known values, without rejecting the ones we have not met yet. */
type LiteralUnion<T extends string> = T | (string & {});

/** What an item carries beyond the baseline. */
export interface ItemExtensions {
  /** The schemes this item's links and assets reference by `auth:refs`. */
  "auth:schemes"?: Record<string, AuthScheme>;
  /** @deprecated superseded by `proj:wkt2` and `proj:projjson`. */
  "eodash:proj4_def"?: Projection;
  renders?: Record<string, Render>;
  "eodash:rasterform"?: string | RasterForm;
  "eodash:merge_assets"?: boolean;
  "eodash:mapProjection"?: Projection;
}

/** What an item's properties carry beyond the common metadata. */
export interface ItemProperties {
  /** Projection extension v2.1: authority and code, e.g. `EPSG:3035`; null without a CRS or a registry code for it. */
  "proj:code"?: string | null;
  "proj:wkt2"?: string | null;
  "proj:projjson"?: PROJJSON | null;
  /** @deprecated removed in projection extension v2.0, superseded by `proj:code`. */
  "proj:epsg"?: number | null;
}

/** What a collection carries beyond the baseline. */
export interface CollectionExtensions {
  /** Projection extension v2.1: authority and code, e.g. `EPSG:3035`; null without a CRS or a registry code for it. */
  "proj:code"?: string | null;
  "proj:wkt2"?: string | null;
  "proj:projjson"?: PROJJSON | null;
  /** @deprecated removed in projection extension v2.0, superseded by `proj:code`. */
  "proj:epsg"?: number | null;
  /** @deprecated superseded by `proj:wkt2` and `proj:projjson`. */
  "eodash:proj4_def"?: Projection;
  renders?: Record<string, Render>;
  /** Point locations are carried by `child` links rather than `item` links. */
  locations?: boolean;
  geoDBID?: string;
  themes?: string[];
  subcode?: string;
  endpointtype?: LiteralUnion<"GeoDB">;
  "eodash:rasterform"?: string | RasterForm;
  "eodash:merge_assets"?: boolean;
  "eodash:mapProjection"?: Projection;
  "eodash:layerExclusive"?: boolean;
  "eodash:jsonform"?: string;
  "eodash:vegadefinition"?: string;
  "eox:colorlegend"?: ColorLegend;
}

export type STACItem = BaseItem<
  ItemExtensions,
  STACLink,
  STACAsset,
  ItemProperties
>;

export type STACCollection = BaseCollection<
  CollectionExtensions,
  STACLink,
  STACAsset
>;

export type STACCatalog = BaseCatalog<unknown, STACLink>;

/** A STAC API item search as a GET query. */
export interface SearchParams {
  collections?: string;
  /** Comma separated: the repeated form a GET would send is ignored. */
  bbox?: string;
  /** An instant, or an interval as `../end`, `start/..` or `start/end`. */
  datetime?: string;
  limit?: number;
  /** A property name, prefixed `-` to sort descending. */
  sortby?: string;
  /** The properties to return, prefixed `-` to leave one out. */
  fields?: string;
  /** A CQL2-text expression. */
  filter?: string;
  "filter-lang"?: "cql2-text";
}

/** STAC API item search response. */
export interface ItemCollection {
  type: "FeatureCollection";
  features: STACItem[];
  links?: STACLink[];
  numberMatched?: number;
  numberReturned?: number;
}

/** A legend whose domain and range are named layer properties. */
export type BoundLegend =
  import("@eox/layercontrol/src/components/layer-config.js").EOxLayerControlLayerConfig["layerConfig"]["legend"];
/** A legend whose domain and range are stated literally. */
type ColorLegend =
  import("@eox/layercontrol/src/components/layer-legend.js").EOxLayerControlLayerLegend["layerLegend"];

/** Document behind `eodash:rasterform`: the controls a raster layer exposes. */
export interface RasterForm {
  jsonform?: Record<string, unknown>;
  legend?: BoundLegend;
}

/** A PROJJSON area of use, in degrees. */
export interface PROJJSONBBox {
  south_latitude: number;
  west_longitude: number;
  north_latitude: number;
  east_longitude: number;
}

/**
 * A PROJJSON CRS, typed only as far as eodash reads it.
 * @see https://proj.org/schemas/v0.7/projjson.schema.json
 */
export interface PROJJSON {
  type: string;
  name: string;
  id?: { authority: string; code: string | number };
  bbox?: PROJJSONBBox;
  usages?: { scope?: string; area?: string; bbox?: PROJJSONBBox }[];
  [key: string]: unknown;
}

/** A projection code, or a definition to register with proj4. */
export type Projection =
  | string
  | number
  | {
      name: string;
      /** proj4 string, WKT or PROJJSON */
      def: string | PROJJSON;
      /** Valid area in projection units */
      extent?: number[];
      /** Area of use in EPSG:4326, to fit the map */
      lonLatExtent?: number[];
    };

/** A scheme carrying the key in the request itself. */
export interface ApiKeyAuthScheme {
  type: "apiKey";
  description?: string;
  /** The parameter the key is sent as. */
  name: string;
  in: "query" | "header" | "cookie";
}

export interface OtherAuthScheme {
  type: "http" | "s3" | "signedUrl" | "oauth2" | "openIdConnect";
  description?: string;
}

export type AuthScheme = ApiKeyAuthScheme | OtherAuthScheme;

/** STAC Authentication Extension, link and asset side. */
export interface AuthRefs {
  /** Names of `auth:schemes` entries on the owning item. */
  "auth:refs"?: string[];
}

/** A link reached through one of the owning item's `auth:schemes`. */
export interface AuthLink extends BaseLink, AuthRefs {}

/** A link to a raster or vector service, whatever protocol serves it. */
export interface WebMapLink extends BaseLink, AuthRefs {
  roles?: string[];
  attribution?: string;
  /** Projection extension v2.1: authority and code, e.g. `EPSG:3035`; null without a CRS or a registry code for it. */
  "proj:code"?: string | null;
  "proj:wkt2"?: string | null;
  "proj:projjson"?: PROJJSON | null;
  /** @deprecated removed in projection extension v2.0, superseded by `proj:code`. */
  "proj:epsg"?: number | null;
  /** @deprecated superseded by `proj:wkt2` and `proj:projjson`. */
  "eodash:proj4_def"?: Projection;
  "eodash:rasterform"?: string | RasterForm;
  "eox:colorlegend"?: ColorLegend;
}

export interface XYZLink extends WebMapLink {
  rel: "xyz";
}

export interface WMSLink extends WebMapLink {
  rel: "wms";
  "wms:layers": string;
  "wms:version"?: string;
  "wms:styles"?: string;
  "wms:dimensions"?: Record<string, string | number>;
  "wms:tilesize"?: number;
}

export interface WMTSLink extends WebMapLink {
  rel: "wmts";
  "wmts:layer": string;
  "wmts:dimensions"?: { style?: string; matrixSet?: string } & Record<
    string,
    unknown
  >;
}

export interface TileJSONLink extends WebMapLink {
  rel: "tilejson";
}

export interface VectorTileLink extends WebMapLink {
  rel: "vector-tile";
  /** Selects which of the item's styles applies to this link. */
  key?: string;
  idProperty?: string;
  layers?: string[];
}

export interface MapboxStyleDocumentLink extends WebMapLink {
  rel: "mapbox-style-document";
  applyOptions?: Record<string, unknown>;
}

/** Points at a style JSON, matched to a link `key` or to asset keys. */
export interface StyleLink extends BaseLink {
  rel: `${string}style${string}`;
  "links:keys"?: string[];
  "asset:keys"?: string[];
}

/** Resolves to a collection. */
export interface ChildLink extends BaseLink {
  rel: "child";
  id?: string;
  datetime?: string;
  start_datetime?: string;
  end_datetime?: string;
  /** `"lat,lon"`, on collections rendered as observation points. */
  latlng?: string;
}

/** Resolves to a STAC item. */
export interface ItemLink extends BaseLink {
  rel: "item";
  id?: string;
  datetime?: string;
  start_datetime?: string;
  end_datetime?: string;
  /** `"lat,lon"`, on collections rendered as observation points. */
  latlng?: string;
  /** The COG a veda endpoint reads the item from. */
  cog_href?: string;
}

/** A url to a style JSON, or several keyed by id. */
export type FlatStyle = string | { id: string; url: string }[];

/** An endpoint driving a process. */
export interface ServiceLink extends BaseLink {
  rel: "service";
  id?: string;
  endpoint?: LiteralUnion<
    "veda" | "veda_stac" | "eoxhub_workspaces" | "sentinelhub" | "STAC"
  >;
  method?: "GET" | "POST";
  body?: Record<string, unknown>;
  "eox:flatstyle"?: FlatStyle;
}

/** Precomputed aggregates for a collection. */
export interface PreAggregationLink extends BaseLink {
  rel: "pre-aggregation";
  "aggregation:interval"?: LiteralUnion<"daily">;
}

/** How many items fall in one interval. */
export interface AggregationBucket {
  /** The datetime the interval starts at. */
  key: string;
  value: number;
}

export interface Aggregation {
  key?: LiteralUnion<"datetime_daily">;
  interval?: LiteralUnion<"daily">;
  buckets?: AggregationBucket[];
}

/** The document behind a `pre-aggregation` link. */
export interface AggregationCollection {
  type: "AggregationCollection";
  aggregations: Aggregation[];
}

export type STACLink =
  | XYZLink
  | WMSLink
  | WMTSLink
  | TileJSONLink
  | VectorTileLink
  | MapboxStyleDocumentLink
  | StyleLink
  | ChildLink
  | ItemLink
  | ServiceLink
  | PreAggregationLink
  | BaseLink;

/**
 * STAC Render extension v2.0.0, carried by a `renders` entry or by the asset it
 * names. `projection` and `tilesize` are eodash additions.
 */
export interface Render {
  assets?: string[];
  title?: string;
  expression?: string;
  projection?: Projection;
  nodata?: number | string;
  resampling?: string;
  rescale?: number[][];
  color_formula?: string;
  colormap?: Record<string, unknown>;
  colormap_name?: string;
  minmax_zoom?: number[];
  bidx?: number[];
  tilesize?: number;
}

interface BaseSTACAsset extends BaseAsset, AuthRefs {
  attribution?: string;
  /** File extension: the asset's size in bytes. */
  "file:size"?: number;
  /** Projection extension v2.1: authority and code, e.g. `EPSG:3035`; null without a CRS or a registry code for it. */
  "proj:code"?: string | null;
  "proj:wkt2"?: string | null;
  "proj:projjson"?: PROJJSON | null;
  /** @deprecated removed in projection extension v2.0, superseded by `proj:code`. */
  "proj:epsg"?: number | null;
  /** @deprecated superseded by `proj:wkt2` and `proj:projjson`. */
  "eodash:proj4_def"?: Projection;
  "eox:flatstyle"?: FlatStyle;
}

export interface GeoJSONAsset extends BaseSTACAsset {
  type: `${string}application/geo+json${string}`;
}

export interface FlatGeobufAsset extends BaseSTACAsset {
  type: `${string}application/vnd.flatgeobuf${string}`;
}

/** A `bands` entry of a zarr asset; `name` is the array inside the asset's group. */
export interface ZarrBand {
  name: string;
  "eo:common_name"?: string;
  [k: string]: unknown;
}

/** A zarr group, single- or multiscale; the version and profile params are not trusted. */
export interface GeoZarrAsset extends BaseSTACAsset {
  type: `application/vnd${"." | "+"}zarr${string}`;
  bands?: ZarrBand[];
}

export interface GeoTIFFAsset extends BaseSTACAsset {
  type: `${string}image/tiff${string}`;
}

export interface GeoDBAsset extends BaseSTACAsset {
  type: `${string}application/geodb+json${string}`;
}

/** An asset eodash renders as a layer. */
export type STACAsset =
  | GeoJSONAsset
  | FlatGeobufAsset
  | GeoZarrAsset
  | GeoTIFFAsset
  | GeoDBAsset
  /** Anything else eodash carries but does not render itself. */
  | BaseSTACAsset;

export interface TileJSON {
  tiles: string[];
  attribution?: string;
  minzoom?: number;
  maxzoom?: number;
  vector_layers?: unknown[];
  scheme?: "xyz" | "tms";
}
