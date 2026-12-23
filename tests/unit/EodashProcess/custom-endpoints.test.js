import { beforeEach, describe, expect, test, vi } from "vitest";

const subs = vi.hoisted(() => ({
  sentinelhub: vi.fn(),
  veda: vi.fn(),
  eoxhub: vi.fn(),
}));
vi.mock("^/EodashProcess/methods/custom-endpoints/sentinelhub", () => ({
  handleSentinelHubProcess: subs.sentinelhub,
}));
vi.mock("^/EodashProcess/methods/custom-endpoints/veda", () => ({
  handleVedaEndpoint: subs.veda,
}));
vi.mock("^/EodashProcess/methods/custom-endpoints/eoxhub-workspaces", () => ({
  handleEOxHubEndpoint: subs.eoxhub,
}));

import {
  BUILT_IN_ENDPOINTS,
  handleCustomEndpoints,
} from "^/EodashProcess/methods/custom-endpoints";

const CHART_LINKS = [
  { rel: "service", endpoint: "sentinelhub", href: "https://sentinelhub" },
  { rel: "service", endpoint: "veda", href: "https://veda" },
];
const LAYER_LINKS = [
  { rel: "service", endpoint: "eoxhub_workspaces", href: "https://eoxhub" },
];
const run = (links) => handleCustomEndpoints(BUILT_IN_ENDPOINTS, { links });
const handleChartCustomEndpoints = async () =>
  // @ts-expect-error the chart data is inline in these tests
  (await run(CHART_LINKS)).chart?.data.values ?? null;
const handleLayersCustomEndpoints = async () => (await run(LAYER_LINKS)).layers;
const chart = (values) => ({ chart: { data: { values } } });

describe("handleChartCustomEndpoints", () => {
  beforeEach(() => {
    subs.sentinelhub.mockReset();
    subs.veda.mockReset();
  });

  test("returns the first handler's data", async () => {
    subs.sentinelhub.mockResolvedValue(chart([{ x: 1 }]));
    subs.veda.mockResolvedValue(chart([{ y: 2 }]));

    expect(await handleChartCustomEndpoints()).toEqual([{ x: 1 }]);
    expect(subs.veda).toHaveBeenCalledWith(
      expect.objectContaining({ link: CHART_LINKS[1] }),
    );
  });

  test("falls through to the next handler when the first yields nothing", async () => {
    subs.sentinelhub.mockResolvedValue(null);
    subs.veda.mockResolvedValue(chart([{ y: 2 }]));

    expect(await handleChartCustomEndpoints()).toEqual([{ y: 2 }]);
  });

  test("treats empty data as invalid and moves on", async () => {
    subs.sentinelhub.mockResolvedValue(chart([]));
    subs.veda.mockResolvedValue(chart([{ y: 2 }]));

    expect(await handleChartCustomEndpoints()).toEqual([{ y: 2 }]);
  });

  test("treats data containing a falsy item as invalid", async () => {
    subs.sentinelhub.mockResolvedValue(chart([{ y: 2 }, null]));
    subs.veda.mockResolvedValue(undefined);

    expect(await handleChartCustomEndpoints()).toBeNull();
  });
});

describe("handleLayersCustomEndpoints", () => {
  beforeEach(() => subs.eoxhub.mockReset());

  test("keeps only valid eox layers (type + source or layers)", async () => {
    subs.eoxhub.mockResolvedValue({
      layers: [
        { type: "Tile", source: { url: "a" } }, // valid
        { type: "Group", layers: [] }, // valid
        { source: { url: "b" } }, // no type
        { type: "Tile" }, // no source/layers
        null, // falsy
      ],
    });

    expect(await handleLayersCustomEndpoints()).toEqual([
      { type: "Tile", source: { url: "a" } },
      { type: "Group", layers: [] },
    ]);
  });

  test("returns an empty list when the handler yields nothing", async () => {
    subs.eoxhub.mockResolvedValue(null);

    expect(await handleLayersCustomEndpoints()).toEqual([]);
  });
});
