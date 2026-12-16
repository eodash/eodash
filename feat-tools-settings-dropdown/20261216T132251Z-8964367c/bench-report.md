### Benchmarks

Previous run → this run. Baseline [`3694c83aa6adb4d36b80ab018b965f151c340fad`](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad), 2026-12-15T11:10:00.665Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- vector rendering, geotiff rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 213.5 → 136.5 | 3.8 → 6.0 | 4.5 → 7.0 | 5.0 → 7.9 | 4.9 → 7.5 | 10.5 → 19.6 | ±15.94% → ±20.34% | 20 → 20 | +57.3% |
| date snap | 144.1 → 86.3 | 6.0 → 7.6 | 6.6 → 12.5 | 7.1 → 12.9 | 7.4 → 15.1 | 9.9 → 23.1 | ±7.22% → ±16.13% | 20 → 20 | +88.7% |
| layer datetime | 113.7 → 96.8 | 8.4 → 8.7 | 8.6 → 9.8 | 8.9 → 10.7 | 8.7 → 12.4 | 12.4 → 14.2 | ±5.42% → ±8.62% | 20 → 20 | +14.0% |
| links=1 | 72.1 → 57.0 | 13.1 → 16.1 | 13.3 → 17.4 | 14.0 → 17.6 | 14.0 → 17.7 | 17.2 → 19.4 | ±4.76% → ±1.94% | 20 → 20 | +30.8% |
| links=10 | 70.3 → 56.7 | 13.3 → 16.6 | 13.5 → 17.5 | 14.4 → 17.7 | 15.4 → 18.0 | 16.9 → 19.0 | ±4.67% → ±1.72% | 20 → 20 | +29.5% |
| links=100 | 62.0 → 49.7 | 15.2 → 17.5 | 15.5 → 19.4 | 16.2 → 20.5 | 17.1 → 20.2 | 18.6 → 31.1 | ±3.54% → ±7.65% | 20 → 20 | +25.1% |
| vector rendering | 19.3 → 17.1 | 47.2 → 47.9 | 49.3 → 58.7 | 52.7 → 60.4 | 51.0 → 62.3 | 77.0 → 105.0 | ±7.31% → ±10.72% | 20 → 20 | = |
| poi selection | 24.9 → 14.3 | 31.6 → 49.0 | 40.9 → 71.9 | 41.2 → 71.7 | 43.9 → 80.0 | 56.4 → 90.0 | ±7.77% → ±7.52% | 20 → 20 | +75.6% |
| select indicator | 15.0 → 6.6 | 47.8 → 115.4 | 61.8 → 150.7 | 73.8 → 153.1 | 93.9 → 156.2 | 131.0 → 204.0 | ±16.88% → ±6.37% | 20 → 20 | +143.9% |
| geozarr bands | 2.3 → 2.4 | 415.2 → 125.7 | 428.2 → 506.4 | 433.2 → 477.5 | 434.8 → 512.8 | 473.9 → 598.6 | ±1.67% → ±11.38% | 20 → 20 | +18.3% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.2 | 305.3 → 305.4 | 305.3 → 305.5 | 305.4 → 305.5 | 305.6 → 305.9 | ±0.02% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.0 | 401.4 → 471.2 | 431.0 → 496.2 | 430.8 → 500.9 | 442.6 → 508.1 | 476.0 → 559.5 | ±1.93% → ±2.07% | 20 → 20 | +15.1% |
| mirrored selection | 1.3 → 0.9 | 716.5 → 994.9 | 761.3 → 1047.9 | 765.9 → 1075.1 | 780.2 → 1135.1 | 841.5 → 1185.6 | ±1.98% → ±2.71% | 20 → 20 | +37.7% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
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
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 54 | 0 | 200, 206 |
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
