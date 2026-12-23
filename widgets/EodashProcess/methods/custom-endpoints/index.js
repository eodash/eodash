import log from "loglevel";
import { handleSentinelHubProcess } from "./sentinelhub";
import { handleVedaEndpoint } from "./veda";
import { handleEOxHubEndpoint } from "./eoxhub-workspaces";

/** @type {import("^/EodashProcess/types").CustomEndpoints} */
export const BUILT_IN_ENDPOINTS = {
  sentinelhub: handleSentinelHubProcess,
  veda: handleVedaEndpoint,
  veda_stac: handleVedaEndpoint,
  eoxhub_workspaces: handleEOxHubEndpoint,
};

/**
 * Runs the handler of every endpoint link in parallel and combines their outputs:
 * the first valid chart wins, valid layers are merged.
 * @param {import("^/EodashProcess/types").CustomEndpoints} endpoints
 * @param {Omit<import("^/EodashProcess/types").CustomEnpointInput, "link">} input
 */
export async function handleCustomEndpoints(endpoints, input) {
  const outputs = await Promise.all(
    input.links.map((link) => {
      const handler =
        typeof link.endpoint === "string" ? endpoints[link.endpoint] : null;
      return handler?.({ ...input, link });
    }),
  );
  log.debug("Custom endpoint outputs:", outputs, "inputs:", input);
  return {
    chart: outputs.map((output) => output?.chart).find(isValidChart) ?? null,
    layers: outputs.flatMap(
      (output) => output?.layers?.filter(isValidEoxLayer) ?? [],
    ),
  };
}

/**
 * @param {import("vega-lite").TopLevelSpec | undefined} chart
 * @returns {chart is import("vega-lite").TopLevelSpec}
 */
function isValidChart(chart) {
  const values = chart?.data && "values" in chart.data && chart.data.values;
  return (
    Array.isArray(values) && !!values.length && values.every((item) => !!item)
  );
}

/**
 * @param {any} layer
 * @returns {layer is import("@eox/map/.").EoxLayer}
 */
function isValidEoxLayer(layer) {
  return !!layer && !!layer.type && (!!layer.source || !!layer.layers);
}
