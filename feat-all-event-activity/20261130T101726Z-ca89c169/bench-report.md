### Benchmarks

Previous run → this run. Baseline [`cb9559651b00e8ca43053a9c65d90d5ca844c935`](https://github.com/eodash/eodash/commit/cb9559651b00e8ca43053a9c65d90d5ca844c935), 2026-11-25T09:41:59.719Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 209.7 → 227.0 | 3.9 → 2.9 | 4.6 → 4.5 | 5.0 → 4.6 | 5.5 → 5.1 | 7.9 → 6.7 | ±11.45% → ±10.83% | 20 → 20 | = |
| date snap | 103.4 → 134.8 | 7.2 → 5.8 | 10.1 → 7.1 | 9.8 → 7.6 | 10.4 → 7.7 | 10.8 → 10.1 | ±4.88% → ±7.65% | 20 → 20 | -29.7% |
| layer datetime | 102.0 → 108.8 | 8.6 → 8.5 | 8.9 → 8.8 | 11.3 → 10.3 | 10.2 → 8.9 | 38.5 → 33.3 | ±32.74% → ±30.42% | 20 → 20 | = |
| links=1 | 58.5 → 73.2 | 15.8 → 13.0 | 17.1 → 13.3 | 17.1 → 13.7 | 17.5 → 13.5 | 18.1 → 16.5 | ±1.57% → ±3.46% | 20 → 20 | -22.4% |
| links=10 | 63.4 → 68.7 | 13.6 → 13.2 | 16.5 → 13.7 | 16.0 → 14.7 | 17.3 → 16.3 | 20.8 → 17.3 | ±5.97% → ±4.64% | 20 → 20 | -16.9% |
| links=100 | 53.1 → 63.1 | 17.7 → 14.9 | 18.8 → 15.4 | 18.8 → 15.9 | 19.0 → 16.8 | 20.0 → 17.9 | ±1.42% → ±2.80% | 20 → 20 | -18.3% |
| poi selection | 29.3 → 21.3 | 24.7 → 28.0 | 32.8 → 50.7 | 36.0 → 53.2 | 40.2 → 65.0 | 56.8 → 89.4 | ±12.12% → ±16.95% | 20 → 20 | +54.3% |
| select indicator | 17.9 → 15.4 | 29.8 → 32.7 | 61.0 → 71.6 | 64.2 → 70.4 | 80.0 → 82.3 | 131.1 → 104.2 | ±18.73% → ±12.86% | 20 → 20 | = |
| vector rendering | 19.4 → 18.9 | 47.3 → 46.3 | 48.9 → 49.0 | 52.1 → 54.4 | 53.3 → 56.2 | 63.0 → 81.5 | ±5.23% → ±8.45% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.9 | 422.6 → 74.7 | 450.3 → 422.4 | 452.7 → 407.0 | 458.7 → 429.2 | 493.8 → 452.7 | ±1.71% → ±9.14% | 20 → 20 | -6.2% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 304.9 | 305.4 → 305.1 | 305.4 → 305.1 | 305.5 → 305.1 | 306.4 → 305.4 | ±0.05% → ±0.02% | 20 → 20 | -0.1% |
| geozarr bands | 3.0 → 2.4 | 57.8 → 389.6 | 457.2 → 405.9 | 436.0 → 414.0 | 462.4 → 417.9 | 478.0 → 490.5 | ±9.64% → ±2.91% | 20 → 20 | -11.2% |
| mirrored selection | 1.3 → 1.5 | 728.4 → 615.8 | 773.7 → 652.5 | 784.0 → 666.6 | 795.8 → 687.0 | 904.2 → 775.5 | ±2.96% → ±2.94% | 20 → 20 | -15.7% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **poi selection** | **2 → 3** | **1 → 1** | **0 → 0** |
| **select indicator** | **7 → 8** | **1 → 1** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |
| **mirrored selection** | **2 → 3** | **6 → 6** | **338K–644K → 338K–644K** |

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
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 60 | 0 | 200, 206 |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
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
