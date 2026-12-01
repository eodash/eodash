### Benchmarks

Previous run → this run. Baseline [`cb9559651b00e8ca43053a9c65d90d5ca844c935`](https://github.com/eodash/eodash/commit/cb9559651b00e8ca43053a9c65d90d5ca844c935), 2026-11-25T09:41:59.719Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- geotiff rendering, vector rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 103.4 → 114.9 | 7.2 → 5.1 | 10.1 → 8.5 | 9.8 → 9.4 | 10.4 → 10.4 | 10.8 → 17.2 | ±4.88% → ±14.89% | 20 → 20 | -15.3% |
| explore item | 209.7 → 151.6 | 3.9 → 5.2 | 4.6 → 6.3 | 5.0 → 7.0 | 5.5 → 7.3 | 7.9 → 14.1 | ±11.45% → ±14.57% | 20 → 20 | = |
| layer datetime | 102.0 → 104.5 | 8.6 → 8.5 | 8.9 → 8.8 | 11.3 → 11.2 | 10.2 → 9.3 | 38.5 → 40.4 | ±32.74% → ±35.67% | 20 → 20 | = |
| links=1 | 58.5 → 67.5 | 15.8 → 13.2 | 17.1 → 13.8 | 17.1 → 15.0 | 17.5 → 16.6 | 18.1 → 17.6 | ±1.57% → ±5.24% | 20 → 20 | -19.5% |
| links=10 | 63.4 → 68.4 | 13.6 → 13.6 | 16.5 → 13.9 | 16.0 → 14.7 | 17.3 → 16.4 | 20.8 → 16.8 | ±5.97% → ±4.11% | 20 → 20 | = |
| links=100 | 53.1 → 54.1 | 17.7 → 16.1 | 18.8 → 18.7 | 18.8 → 18.5 | 19.0 → 18.9 | 20.0 → 20.1 | ±1.42% → ±2.44% | 20 → 20 | = |
| geotiff rendering | 2.2 → 3.5 | 422.6 → 43.3 | 450.3 → 444.9 | 452.7 → 417.9 | 458.7 → 452.4 | 493.8 → 569.5 | ±1.71% → ±13.05% | 20 → 20 | = |
| poi selection | 29.3 → 17.1 | 24.7 → 46.3 | 32.8 → 58.9 | 36.0 → 59.4 | 40.2 → 62.9 | 56.8 → 74.2 | ±12.12% → ±6.14% | 20 → 20 | +79.1% |
| vector rendering | 19.4 → 17.3 | 47.3 → 47.5 | 48.9 → 58.4 | 52.1 → 58.8 | 53.3 → 62.2 | 63.0 → 86.3 | ±5.23% → ±7.45% | 20 → 20 | = |
| geozarr bands | 3.0 → 2.7 | 57.8 → 79.9 | 457.2 → 441.3 | 436.0 → 430.3 | 462.4 → 450.3 | 478.0 → 513.9 | ±9.64% → ±9.29% | 20 → 20 | = |
| select indicator | 17.9 → 8.0 | 29.8 → 98.9 | 61.0 → 128.3 | 64.2 → 126.1 | 80.0 → 134.9 | 131.1 → 148.2 | ±18.73% → ±5.31% | 20 → 20 | +110.3% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.0 | 305.4 → 305.2 | 305.4 → 305.2 | 305.5 → 305.3 | 306.4 → 305.6 | ±0.05% → ±0.02% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.2 | 728.4 → 798.8 | 773.7 → 831.2 | 784.0 → 854.4 | 795.8 → 863.9 | 904.2 → 1059.6 | ±2.96% → ±3.80% | 20 → 20 | +7.4% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| **mirrored selection** | **2 → 2** | **6 → 6** | **338K–644K → 338K–644K** |

<details><summary>urls, totals over 20 runs</summary>

| benchmark | url | requests | fetches | bytes | status |
| --- | --- | --- | --- | --- | --- |
| date snap | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000015.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000018.json` | 20 | 0 | 0 | mocked |
| explore item | none | | | | |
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
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 57 | 0 | 200, 206 |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11346K | 206 |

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
