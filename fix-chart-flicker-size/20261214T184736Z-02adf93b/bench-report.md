### Benchmarks

Previous run → this run. Baseline [`512dbc0d83be9a50c7737c191aa8436b1a290b98`](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98), 2026-12-10T13:31:07.803Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 122.3 → 216.1 | 6.2 → 3.2 | 8.2 → 4.8 | 8.7 → 4.8 | 9.6 → 5.0 | 16.6 → 6.6 | ±14.09% → ±7.75% | 20 → 20 | -41.1% |
| date snap | 93.7 → 159.5 | 6.4 → 3.9 | 11.9 → 6.4 | 11.6 → 6.4 | 13.9 → 6.5 | 19.2 → 7.4 | ±13.70% → ±4.87% | 20 → 20 | -46.4% |
| layer datetime | 91.9 → 107.8 | 8.8 → 8.5 | 11.0 → 8.7 | 13.1 → 11.1 | 12.4 → 8.8 | 50.4 → 43.9 | ±39.00% → ±40.26% | 20 → 20 | -20.5% |
| links=1 | 58.0 → 68.8 | 16.6 → 13.2 | 17.2 → 14.3 | 17.2 → 14.7 | 17.3 → 15.5 | 18.5 → 17.8 | ±1.22% → ±5.09% | 20 → 20 | -16.9% |
| links=10 | 62.6 → 69.4 | 14.0 → 13.4 | 16.9 → 13.7 | 16.1 → 14.5 | 17.4 → 16.1 | 18.0 → 17.2 | ±4.61% → ±4.50% | 20 → 20 | -18.9% |
| links=100 | 52.4 → 59.8 | 17.0 → 15.4 | 19.0 → 16.1 | 19.2 → 16.8 | 19.8 → 17.8 | 23.4 → 19.2 | ±4.30% → ±3.92% | 20 → 20 | -15.5% |
| poi selection | 14.8 → 19.8 | 47.7 → 37.1 | 67.8 → 50.1 | 69.1 → 52.3 | 75.8 → 58.2 | 87.6 → 76.1 | ±6.91% → ±9.03% | 20 → 20 | -26.2% |
| vector rendering | 17.0 → 18.3 | 47.9 → 46.2 | 58.8 → 52.8 | 60.2 → 55.9 | 64.1 → 61.2 | 89.7 → 73.6 | ±7.79% → ±7.44% | 20 → 20 | = |
| select indicator | 6.8 → 13.2 | 131.6 → 53.7 | 144.7 → 68.5 | 148.4 → 83.3 | 152.3 → 106.6 | 182.6 → 149.1 | ±4.06% → ±16.13% | 20 → 20 | -52.6% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.3 | 305.3 → 305.5 | 305.3 → 305.5 | 305.4 → 305.6 | 305.8 → 306.0 | ±0.04% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.0 → 2.2 | 439.6 → 414.8 | 488.7 → 457.3 | 494.0 → 461.3 | 503.9 → 478.1 | 557.9 → 503.9 | ±2.76% → ±2.35% | 20 → 20 | -6.4% |
| geozarr bands | 3.8 → 2.2 | 57.1 → 436.7 | 483.5 → 454.2 | 423.9 → 457.3 | 488.5 → 461.4 | 510.1 → 521.6 | ±16.69% → ±2.11% | 20 → 20 | -6.1% |
| mirrored selection | 0.9 → 1.3 | 986.1 → 745.6 | 1036.9 → 779.1 | 1057.0 → 790.9 | 1083.8 → 798.4 | 1172.1 → 965.8 | ±2.19% → ±3.42% | 20 → 20 | -24.9% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |
| **mirrored selection** | **2 → 2** | **6 → 6** | **338K–644K → 338K–644K** |

<details><summary>urls, totals over 20 runs</summary>

| benchmark | url | requests | fetches | bytes | status |
| --- | --- | --- | --- | --- | --- |
| explore item | none | | | | |
| date snap | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000015.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000018.json` | 20 | 0 | 0 | mocked |
| layer datetime | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
| links=1 | `/stac/indicators/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
| links=10 | `/stac/indicators/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| links=100 | `/stac/indicators/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 60 | 0 | 200, 206 |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 12264K | 206 |

</details>

<details><summary>Glossary</summary>

| column | meaning |
| --- | --- |
| hz | runs per second |
| min | fastest sample |
| p50 | median; what the last column compares |
| mean | average |
| p75 | 75th percentile |
| p99 | 99th percentile |
| rme | relative margin of error |
| samples | timed iterations |
| median Δ | change in the median (p50) when it leaves the middle two thirds of the baseline's samples; `=` inside |
| requests | requests the application issued through its HTTP client per run; the tests resolve them from fixtures (`mocked`), so nothing is transferred |
| fetches | requests the browser issued over the network per run: tiles, data files, anything the tests do not intercept |
| bytes | encoded body size of the responses; 0 where the origin sends no `timing-allow-origin` header |
| status | `mocked` where the tests resolved the request; HTTP codes where the browser fetched it; both where the application did both |

</details>
