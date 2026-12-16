import log from "loglevel";
import { extractRoles, isBaseLayerOrOverlay } from "../helpers/assets.js";
import { createHTTPInstance } from "../http.js";
import { mergeGeojsons } from "../helpers/geojson.js";
import {
  getDefaultGeoZarrBands,
  getGeoZarrLayerDatetime,
  isRenderableGeoZarrAsset,
} from "../helpers/geozarr.js";
import {
  createLayerConfigHelpers,
  getBandsProperty,
} from "../helpers/layer-config.js";
import { createAssetID } from "../helpers/layers.js";
import { getProjection, getProjectionCode } from "../helpers/projection.js";
import { addTooltipInteraction, resolveStyle } from "../helpers/style.js";

/**
 * Generates map layers from STAC asset data (GeoTIFF, GeoJSON, FlatGeoBuf, Zarr).
 *
 * @param {string} collectionId
 * @param {string} title
 * @param {Record<string,import("../types").STACAsset>} assets
 * @param {import("../types").STACItem | import("../types").STACCollection} stacObject
 * @param {Record<string, unknown>} [layerDatetime]
 * @param {object | null} [extraProperties]
 * @param {import("../types").STACCollection | null} [collection]
 * @param {object} [options]
 * @param {import("../http.js").HttpClient} [options.http]
 * @param {import("../types").LayerConfigHelpers} [options.layerConfigHelpers]
 * @param {boolean} [options.mergeAssets]
 * @param {boolean} [options.timeControlValues] - whether layers carry `timeControlValues`. Default `true`.
 * @param {string} [options.currentStep] - the item's own step, which GeoZarr cubes carry instead of the item-level `layerDatetime`
 * @returns {Promise<{ layers: import("@eox/map").EoxLayer[], projections: import("../types").Projection[] }>}
 **/
export async function createLayersFromAssets(
  collectionId,
  title,
  assets,
  stacObject,
  layerDatetime,
  extraProperties,
  collection,
  options = {},
) {
  const {
    http = createHTTPInstance(),
    layerConfigHelpers = createLayerConfigHelpers(),
    mergeAssets,
    timeControlValues: withTimeControlValues = true,
    currentStep,
  } = options;
  const shouldMergeAssets =
    mergeAssets !== undefined
      ? mergeAssets
      : stacObject?.["eodash:merge_assets"] !== false;
  const { extractLayerConfig, applyRasterFormValue } = layerConfigHelpers;
  log.debug("Creating layers from assets");
  /** @type {import("@eox/map").EoxLayer[]} */
  const jsonArray = [];
  /** @type {import("../types").Projection[]} */
  const projections = [];
  const geoTIFFSources = [];
  const geoTIFFIdx = [];

  const geoJsonSources = [];
  const geoJsonIdx = [];

  const fgbIdx = [];
  const fgbSources = [];
  const zarrAssetIds = [];
  const zarrIdx = [];
  const assetIds = [];
  /** @type {Map<string, ReturnType<typeof resolveStyle>>} */
  const assetStyles = new Map();
  /** @param {string} assetName */
  const resolveAssetStyle = (assetName) => {
    if (!assetStyles.has(assetName)) {
      assetStyles.set(
        assetName,
        resolveStyle(stacObject, collection, http, undefined, assetName),
      );
    }
    return assetStyles.get(assetName);
  };

  for (const [idx, assetId] of Object.keys(assets).entries()) {
    assetIds.push(assetId);
    const assetName = assetId;

    if (
      assets[assetId]?.type?.includes("application/geo+json") &&
      assets[assetId]?.href?.includes("http")
    ) {
      const styles = await resolveAssetStyle(assetName);
      const { layerConfig } = extractLayerConfig(styles);
      let href = assets[assetId].href;
      if (layerConfig) {
        const mockLayer = {
          type: "Vector",
          source: { url: href },
          properties: { layerConfig },
        };
        applyRasterFormValue(mockLayer);
        href = mockLayer.source.url;
      }
      geoJsonSources.push(href);
      geoJsonIdx.push(idx);
    } else if (
      assets[assetId]?.type?.includes("application/vnd.flatgeobuf") &&
      assets[assetId]?.href?.includes("http")
    ) {
      const styles = await resolveAssetStyle(assetName);
      const { layerConfig } = extractLayerConfig(styles);
      let href = assets[assetId].href;
      if (layerConfig) {
        const mockLayer = {
          type: "Vector",
          source: { url: href },
          properties: { layerConfig },
        };
        applyRasterFormValue(mockLayer);
        href = mockLayer.source.url;
      }
      fgbSources.push(href);
      fgbIdx.push(idx);
    } else if (isRenderableGeoZarrAsset(assets[assetId], stacObject)) {
      zarrAssetIds.push(assetId);
      zarrIdx.push(idx);
    } else if (
      assets[assetId]?.type?.includes("image/tiff") &&
      assets[assetId]?.href?.includes("http")
    ) {
      geoTIFFIdx.push(idx);
      geoTIFFSources.push({
        url: assets[assetId].href,
        ...(assets[assetId].attribution
          ? { attributions: assets[assetId].attribution }
          : {}),
      });
    } else if (assets[assetId]?.type?.includes("application/geodb+json")) {
      const responseData = await http.get(assets[assetId].href);
      if (
        !responseData ||
        !Array.isArray(responseData) ||
        responseData.length === 0
      ) {
        console.error(
          "[eodash] GeoDB response data is not in expected format",
          responseData,
        );
        continue;
      }
      /** @type {Record<string,any>[]} */
      const features = [];
      responseData.forEach((ftr, i) => {
        const { geometry, ...properties } = ftr;
        if (
          geometry.type === "MultiPoint" ||
          geometry.type === "MultiPolygon"
        ) {
          geometry.coordinates.forEach(
            (
              /** @type {Record<string,any>[]} */ coordPair,
              /** @type {number} */ j,
            ) => {
              const singleGeometry = {
                type: geometry.type === "MultiPoint" ? "Point" : "Polygon",
                coordinates: coordPair,
              };
              features.push({
                type: "Feature",
                id: `${i}_${j}`,
                properties,
                geometry: singleGeometry,
              });
            },
          );
        } else {
          features.push({
            type: "Feature",
            properties,
            id: `${i}`,
            geometry: geometry,
          });
        }
      });

      const geojson = {
        type: "FeatureCollection",
        features: features,
      };
      geoJsonSources.push(
        "data:application/json;charset=utf-8," +
          encodeURIComponent(JSON.stringify(geojson)),
      );
      geoJsonIdx.push(idx);
    }
  }

  if (geoTIFFSources.length) {
    for (const [i, geotiffSource] of geoTIFFSources.entries()) {
      const assetName = assetIds[geoTIFFIdx[i]];
      const styles = await resolveStyle(
        stacObject,
        collection,
        http,
        undefined,
        assetName,
      );
      let { layerConfig, style } = extractLayerConfig(styles);
      let assetLayerId = createAssetID(
        collectionId,
        stacObject.id,
        geoTIFFIdx[i],
      );
      const isBaseOrOverlay = isBaseLayerOrOverlay(assets[assetName]);
      if (isBaseOrOverlay) {
        assetLayerId = assetName;
      }
      log.debug("Creating WebGLTile layer from GeoTIFF", assetLayerId);
      log.debug("Configured Sources", geoTIFFSources);
      const sources = shouldMergeAssets ? geoTIFFSources : [geotiffSource];
      const layer = {
        /** @type {"WebGLTile"} */
        type: "WebGLTile",
        source: {
          /** @type {"GeoTIFF"} */
          type: "GeoTIFF",
          normalize: !style,
          interpolate: false,
          sources,
          // geotiff.js requires blockSize to enable byte-range caching across requests
          sourceOptions: { blockSize: 65536 },
        },
        properties: {
          id: assetLayerId,
          title: assets[assetName]?.title || title,
          ...(!isBaseOrOverlay && { layerConfig }),
          layerDatetime,
        },
        style,
      };
      if (extraProperties) {
        layer.properties = { ...layer.properties, ...extraProperties };
      }
      extractRoles(layer, assets[assetName]);
      addTooltipInteraction(layer, style);
      jsonArray.push(layer);
      if (shouldMergeAssets) break;
    }
  }

  if (zarrAssetIds.length) {
    for (const [i, assetName] of zarrAssetIds.entries()) {
      const fetchedStyle = await resolveStyle(
        stacObject,
        collection,
        http,
        undefined,
        assetName,
      );
      let { layerConfig, style } = extractLayerConfig(fetchedStyle);
      const isBaseOrOverlay = isBaseLayerOrOverlay(assets[assetName]);
      if (!isBaseOrOverlay && !layerConfig) {
        ({ layerConfig } = extractLayerConfig({
          jsonform: {
            type: "object",
            title: "Layer Settings",
            autofill: true,
            properties: {},
          },
        }));
        if (layerConfig) {
          layerConfig.autofill = true;
          layerConfig.style = true;
        }
      }
      const bandsPath = getBandsProperty(layerConfig?.schema);
      const defaultBands = getDefaultGeoZarrBands(
        assets[assetName],
        bandsPath?.reduce((node, key) => node?.[key], layerConfig?.schema)
          ?.default,
      );

      let assetLayerId = createAssetID(collectionId, stacObject.id, zarrIdx[i]);
      if (isBaseOrOverlay) {
        assetLayerId = assetName;
      }

      log.debug("Creating WebGLTile layer from GeoZarr", assetLayerId);
      const assetProjection =
        getProjection(assets[assetName]) ||
        getProjection(stacObject) ||
        getProjection(collection);
      if (assetProjection) {
        projections.push(assetProjection);
      }
      const projection = assetProjection
        ? getProjectionCode(assetProjection)
        : undefined;

      const geoZarrLayerDatetime = getGeoZarrLayerDatetime(
        assets[assetName],
        stacObject,
        layerDatetime,
        currentStep,
      );

      const layer = {
        /** @type {"WebGLTile"} */
        type: "WebGLTile",
        properties: {
          id: assetLayerId,
          title: assets[assetName]?.title || title,
          ...(!isBaseOrOverlay && { layerConfig }),
          ...(geoZarrLayerDatetime && { layerDatetime: geoZarrLayerDatetime }),
          // left unset, eox-map fills the global timeline with the store's slices
          ...(!withTimeControlValues && { timeControlValues: false }),
        },
        source: {
          /** @type {"GeoZarr"} */
          type: "GeoZarr",
          url: assets[assetName].href,
          bands: defaultBands,
          ...(projection && { projection }),
        },
        ...(style ? { style } : {}),
      };
      applyRasterFormValue(layer);
      if (extraProperties) {
        layer.properties = { ...layer.properties, ...extraProperties };
      }
      extractRoles(layer, assets[assetName]);
      jsonArray.push(layer);
    }
  }

  if (geoJsonSources.length) {
    for (const [i, geoJsonSource] of geoJsonSources.entries()) {
      const assetName = assetIds[geoJsonIdx[i]];
      const styles = await resolveAssetStyle(assetName);
      let { layerConfig, style } = extractLayerConfig(styles);
      let assetLayerId = createAssetID(
        collectionId,
        stacObject.id,
        geoJsonIdx[i],
      );
      const isBaseOrOverlay = isBaseLayerOrOverlay(assets[assetName]);
      if (isBaseOrOverlay) {
        assetLayerId = assetName;
      }

      log.debug(`Creating Vector layer from GeoJsons`, assetLayerId);
      const assetProjection = getProjection(assets[assetName]);
      if (assetProjection) {
        projections.push(assetProjection);
      }
      const projection = getProjectionCode(assetProjection) || "EPSG:4326";
      const geoJSONURL = !shouldMergeAssets
        ? geoJsonSource
        : await mergeGeojsons(geoJsonSources, http);

      const layer = {
        /** @type {"Vector"} */
        type: "Vector",
        source: {
          /** @type {"Vector"} */
          type: "Vector",
          url: geoJSONURL,
          format: {
            /** @type {"GeoJSON"} */
            type: "GeoJSON",
            dataProjection: projection,
          },
          ...(assets[assetName].attribution
            ? { attributions: assets[assetName].attribution }
            : {}),
        },
        properties: {
          id: assetLayerId,
          title: assets[assetName]?.title || title,
          layerDatetime,
          ...(layerConfig &&
            !isBaseOrOverlay && {
              layerConfig: {
                ...layerConfig,
                style,
              },
            }),
        },
        ...(!style?.variables && { style }),
        interactions: [],
      };
      layer.properties = { ...layer.properties, ...(extraProperties ?? {}) };
      extractRoles(layer, assets[assetName]);
      addTooltipInteraction(layer, style);
      applyRasterFormValue(layer);
      jsonArray.push(layer);
      if (shouldMergeAssets) break;
    }
  }
  if (fgbSources.length) {
    for (const [i, fgbSource] of fgbSources.entries()) {
      const assetName = assetIds[fgbIdx[i]];
      const styles = await resolveAssetStyle(assetName);
      let { layerConfig, style } = extractLayerConfig(styles);
      let assetLayerId = createAssetID(collectionId, stacObject.id, fgbIdx[i]);
      const isBaseOrOverlay = isBaseLayerOrOverlay(assets[assetName]);
      if (isBaseOrOverlay) {
        assetLayerId = assetName;
      }
      log.debug(`Creating Vector layer from FlatGeoBuf`, assetLayerId);
      const assetProjection = getProjection(assets[assetName]);
      if (assetProjection) {
        projections.push(assetProjection);
      }
      const projection = getProjectionCode(assetProjection) || "EPSG:4326";
      const urlsObject = {
        url: !shouldMergeAssets ? fgbSource : fgbSources,
      };
      const layer = {
        /** @type {"Vector"} */
        type: "Vector",
        source: {
          ...urlsObject,
          /** @type {"FlatGeoBuf"} */
          type: "FlatGeoBuf",
          projection,
          ...(assets[assetName].attribution
            ? { attributions: assets[assetName].attribution }
            : {}),
        },
        properties: {
          id: assetLayerId,
          title: assets[assetName]?.title || title,
          layerDatetime,
          ...(layerConfig &&
            !isBaseOrOverlay && {
              layerConfig: {
                ...layerConfig,
                style,
              },
            }),
        },
        ...(!style?.variables && { style }),
        interactions: [],
      };
      layer.properties = { ...layer.properties, ...(extraProperties ?? {}) };
      extractRoles(layer, assets[assetName]);
      addTooltipInteraction(layer, style);
      applyRasterFormValue(layer);
      jsonArray.push(layer);
      if (shouldMergeAssets) break;
    }
  }

  return { layers: jsonArray, projections };
}
