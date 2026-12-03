import log from "loglevel";
import {
  collectionsPalette,
  layerControlFormValue,
  layerControlFormValueCompare,
  restoredCompareLayersState,
  restoredLayersState,
} from "./states";
import { createEodashIndicator } from "@eodash/stac";
import { findReaderByLayerId } from "@eodash/stac/helpers";
import { axios } from "@/plugins/axios";
import WebFontLoader from "webfontloader";

/**
 * Applies restored layerConfig overrides from URL query parameters to collection readers.
 *
 * @param {import("@eodash/stac").Reader[]} readers
 * @param {boolean} [compare=false]
 */
export const applyRestoredLayerConfigsToReaders = (
  readers,
  compare = false,
) => {
  const state = compare
    ? restoredCompareLayersState.value
    : restoredLayersState.value;
  if (!state || !readers?.length) return;

  const targetFormValue = compare
    ? layerControlFormValueCompare
    : layerControlFormValue;

  for (const [key, override] of Object.entries(state)) {
    const config = override?.config;
    if (!config || typeof config !== "object") continue;

    targetFormValue.value = {
      ...targetFormValue.value,
      [key]: { ...(targetFormValue.value?.[key] ?? {}), ...config },
    };

    const reader = findReaderByLayerId(readers, key);
    if (reader?.persistLayerConfig) {
      reader.persistLayerConfig(
        /** @type {import("@eodash/stac").EodashLayerConfig} */ ({
          type: "style",
          schema: {},
        }),
        config,
      );
      reader.persistLayerConfig(
        /** @type {import("@eodash/stac").EodashLayerConfig} */ ({
          type: "tileUrl",
          schema: {},
        }),
        config,
      );
    }
  }
};

/**
 * Loads font in the app using `webfontloader`
 *
 * @param {import("@/types").Eodash["brand"]["font"]} fontConfig
 * @param {boolean} isWebComponent
 * @returns {Promise<string[]>} - Font family name
 * @see {@link "https://github.com/typekit/webfontloader"}
 */
export const loadFont = async (fontConfig, isWebComponent) => {
  if (!fontConfig) {
    return [];
  }

  let headerFamily = "",
    bodyFamily = "",
    headerLink = "",
    bodyLink = "";
  if ("headers" in fontConfig) {
    headerFamily = fontConfig?.headers?.family;
    headerLink = fontConfig.headers.link ?? "";
    bodyFamily = fontConfig?.body?.family;
    bodyLink = fontConfig.body.link ?? "";
  } else {
    headerFamily = fontConfig.family;
    headerLink = fontConfig.link ?? "";
    bodyFamily = fontConfig?.family;
    bodyLink = fontConfig.link ?? "";
  }
  const families =
    headerFamily === bodyFamily ? [headerFamily] : [headerFamily, bodyFamily];
  const urls = [];
  if (bodyLink && headerLink) {
    if (bodyLink !== headerLink) {
      urls.push(bodyLink);
      urls.push(headerLink);
    } else {
      urls.push(bodyLink);
    }
  }

  WebFontLoader.load({
    classes: false,
    custom: {
      // Use FVD notation to include families https://github.com/typekit/fvd
      families,
      // Path to stylesheet that defines font-face
      urls,
    },
    fontactive(familyName, _fvd) {
      const stylesheet = new CSSStyleSheet();

      const bodyRule = `
         ${isWebComponent ? "eo-dash" : `:root`} {
          font-family: ${bodyFamily};
          --vc-font-family: ${bodyFamily};
          }
           eox-layercontrol,
           eox-map,
           eox-jsonform,
           eox-timecontrol,
           eox-itemfilter,
           eox-geosearch,
           eox-feedback,
           eox-chart,
           eox-stacinfo{
            --eox-body-font-family: ${bodyFamily};
             font-family: ${bodyFamily}
            ;
           }
            *[class*="text-body"]{
              font-family: ${bodyFamily}
            }
            `;

      const headersRule = `
           ${
             isWebComponent
               ? `
            eo-dash h1,
            eo-dash h2,
            eo-dash h3,
            eo-dash h4,
            eo-dash h5,
            eo-dash *[class*="header"]
            `
               : `
            h1,
            h2,
            h3,
            h4,
            h5,
            *[class*="header"]`
           } {
           font-family: ${headerFamily} !important;
         }
           eox-layercontrol,
           eox-map,
           eox-jsonform,
           eox-timecontrol,
           eox-itemfilter,
           eox-feedback,
           eox-geosearch,
           eox-chart,
           eox-stacinfo {
          --eox-header-font-family: ${headerFamily};
          `;
      const isOne = headerFamily && headerFamily === bodyFamily;
      const styles = isOne
        ? bodyRule + "\n" + headersRule
        : familyName == bodyFamily
          ? bodyRule
          : headersRule;
      stylesheet.replaceSync(styles);
      document?.adoptedStyleSheets?.push(stylesheet);
    },
    fontinactive(familyName, _fvd) {
      throw new Error(`error loading font: ${familyName}`);
    },
  });
  return families;
};

/**
 *  @param {string} text
 *  @param {import("vue").Ref<boolean>} showIcon
 **/
export const copyToClipBoard = async (text, showIcon) => {
  await navigator.clipboard.writeText(text);
  showIcon.value = true;
  setTimeout(() => {
    showIcon.value = false;
  }, 2000);
};

/**
 * Sets the color palette for STAC indicators
 * @param {string[]} colors
 **/
export const setCollectionsPalette = (colors) => {
  log.debug("Setting collections color palette", colors);
  collectionsPalette.splice(0, collectionsPalette.length);
  collectionsPalette.push(...colors);
};

/**
 * Fetches indicator collections and populates the reactive reader array.
 *
 * @param {import("@eodash/stac").Reader[]} eodashCollections - Reactive array to receive the initialized collection readers
 * @param {import("@eodash/stac").STACCollection} selectedStac - Indicator collection metadata
 * @param {string} absoluteUrl - Indicator URL used as the base for relative collection links
 * @param {string[]} colors - Color palette assigned cyclically across collections
 * @param {boolean} isAPI - Whether collections are backed by a STAC API endpoint
 * @param {object} [rasterOptions] - Default options applied when building layers
 * @param {string} [rasterOptions.rasterEndpoint]
 * @param {import("@eodash/stac").BuildContext["upscalingEndpoints"]} [rasterOptions.upscalingEndpoints]
 * @param {Record<string, any> | null} [rasterOptions.tileMatrixSets]
 * @param {import("@eodash/stac").BuildContext["renders"]} [rasterOptions.renders]
 * @param {string} [rasterOptions.viewProjection]
 * @param {boolean} [isCompare=false] - Whether these collections belong to the compare map
 */
export const updateEodashCollections = async (
  eodashCollections,
  selectedStac,
  absoluteUrl,
  colors,
  isAPI,
  rasterOptions = {},
  isCompare = false,
) => {
  // init eodash collections via indicator reader
  const indicator = await createEodashIndicator(absoluteUrl, {
    stac: selectedStac,
    api: isAPI,
    client: axios,
    colors,
    ...rasterOptions,
  });

  eodashCollections.splice(0, eodashCollections.length, ...indicator.readers);
  applyRestoredLayerConfigsToReaders(eodashCollections, isCompare);
};
/**
 *
 * @param {Element | string} selector
 */
export const getElement = (selector) => {
  const eoDash = document.querySelector("eo-dash");
  if (!eoDash) {
    //@ts-expect-error selectior can be a string or an Element
    return document.querySelector(selector);
  }
  //@ts-expect-error selector can be a string or an Element
  return eoDash.shadowRoot?.querySelector(selector);
};

/**
 * Recursively searches parents for overlay HTML element (mobile tab root)
 *
 * @param { HTMLElement } el - HTML component, starting search from.
 * @returns { HTMLElement | null }
 */
export const getOverlayParent = (el) => {
  while (el) {
    if (el.id === "overlay" || el.classList.contains("panel")) {
      return el;
    }
    //@ts-expect-error selector can be null or an Element
    el = el.parentElement;
  }
  return null;
};
