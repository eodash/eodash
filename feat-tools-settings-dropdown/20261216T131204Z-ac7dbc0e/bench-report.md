### Benchmarks

Previous run → this run. Baseline [`3694c83aa6adb4d36b80ab018b965f151c340fad`](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad), 2026-12-15T11:10:00.665Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 213.5 → 260.4 | 3.8 → 3.2 | 4.5 → 3.9 | 5.0 → 3.9 | 4.9 → 4.0 | 10.5 → 5.4 | ±15.94% → ±6.78% | 20 → 20 | -12.4% |
| date snap | 144.1 → 102.3 | 6.0 → 8.5 | 6.6 → 9.8 | 7.1 → 9.8 | 7.4 → 10.0 | 9.9 → 12.0 | ±7.22% → ±3.86% | 20 → 20 | +48.1% |
| layer datetime | 113.7 → 114.7 | 8.4 → 8.5 | 8.6 → 8.6 | 8.9 → 8.7 | 8.7 → 8.7 | 12.4 → 10.4 | ±5.42% → ±2.57% | 20 → 20 | = |
| links=1 | 72.1 → 71.8 | 13.1 → 13.0 | 13.3 → 13.2 | 14.0 → 14.0 | 14.0 → 15.1 | 17.2 → 16.5 | ±4.76% → ±4.33% | 20 → 20 | = |
| links=10 | 70.3 → 72.1 | 13.3 → 13.3 | 13.5 → 13.5 | 14.4 → 13.9 | 15.4 → 13.8 | 16.9 → 16.5 | ±4.67% → ±3.46% | 20 → 20 | = |
| links=100 | 62.0 → 60.4 | 15.2 → 15.1 | 15.5 → 15.8 | 16.2 → 16.7 | 17.1 → 18.1 | 18.6 → 19.3 | ±3.54% → ±4.32% | 20 → 20 | = |
| poi selection | 24.9 → 23.0 | 31.6 → 30.6 | 40.9 → 44.6 | 41.2 → 45.1 | 43.9 → 49.8 | 56.4 → 62.0 | ±7.77% → ±9.09% | 20 → 20 | = |
| select indicator | 15.0 → 14.5 | 47.8 → 46.8 | 61.8 → 68.5 | 73.8 → 74.2 | 93.9 → 86.5 | 131.0 → 112.6 | ±16.88% → ±13.17% | 20 → 20 | = |
| vector rendering | 19.3 → 18.8 | 47.2 → 48.4 | 49.3 → 50.2 | 52.7 → 54.1 | 51.0 → 56.7 | 77.0 → 74.5 | ±7.31% → ±6.61% | 20 → 20 | = |
| geozarr bands | 2.3 → 3.2 | 415.2 → 53.8 | 428.2 → 422.2 | 433.2 → 406.2 | 434.8 → 426.0 | 473.9 → 448.4 | ±1.67% → ±9.60% | 20 → 20 | -1.4% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.2 | 305.3 → 305.3 | 305.3 → 305.4 | 305.4 → 305.4 | 305.6 → 306.0 | ±0.02% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 401.4 → 417.9 | 431.0 → 439.6 | 430.8 → 439.4 | 442.6 → 446.5 | 476.0 → 468.9 | ±1.93% → ±1.46% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 716.5 → 715.3 | 761.3 → 754.5 | 765.9 → 770.4 | 780.2 → 779.4 | 841.5 → 922.2 | ±1.98% → ±3.37% | 20 → 20 | = |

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
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| **geozarr bands** | **0 → 0** | **10 → 1–10** | **0 → 0** |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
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
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 57 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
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
