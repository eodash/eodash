### Benchmarks

Previous run → this run. Baseline [`eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4`](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4), 2026-12-01T15:21:08.448Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=100, links=10: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 209.2 → 114.7 | 3.2 → 6.5 | 4.6 → 8.5 | 5.4 → 9.5 | 5.4 → 9.3 | 12.7 → 19.6 | ±21.40% → ±17.58% | 20 → 20 | +84.8% |
| date snap | 139.5 → 87.2 | 3.4 → 7.8 | 6.8 → 12.1 | 7.7 → 12.4 | 9.8 → 14.1 | 10.5 → 22.8 | ±11.67% → ±14.37% | 20 → 20 | +79.3% |
| layer datetime | 98.0 → 90.3 | 8.5 → 8.8 | 8.9 → 11.5 | 12.1 → 13.2 | 12.5 → 12.7 | 42.6 → 47.4 | ±34.93% → ±35.79% | 20 → 20 | = |
| links=1 | 70.8 → 57.4 | 13.2 → 16.5 | 13.4 → 17.3 | 14.3 → 17.4 | 15.8 → 17.6 | 17.2 → 19.2 | ±5.17% → ±1.69% | 20 → 20 | +29.5% |
| links=100 | 56.0 → 53.1 | 15.4 → 17.0 | 18.1 → 18.4 | 18.0 → 19.0 | 18.5 → 19.3 | 22.5 → 23.8 | ±4.55% → ±4.67% | 20 → 20 | = |
| links=10 | 69.2 → 56.3 | 13.3 → 17.1 | 13.8 → 17.7 | 14.6 → 17.8 | 15.9 → 17.9 | 17.3 → 18.6 | ±4.39% → ±1.02% | 20 → 20 | +28.7% |
| poi selection | 26.6 → 18.6 | 26.9 → 33.5 | 34.4 → 63.1 | 39.7 → 58.2 | 49.8 → 67.5 | 58.4 → 84.9 | ±11.98% → ±12.34% | 20 → 20 | +83.6% |
| vector rendering | 18.5 → 16.2 | 48.3 → 48.7 | 50.2 → 63.2 | 55.3 → 62.7 | 60.9 → 65.4 | 71.7 → 84.2 | ±7.51% → ±6.57% | 20 → 20 | = |
| select indicator | 18.5 → 13.0 | 31.6 → 50.0 | 58.5 → 84.1 | 57.3 → 81.0 | 66.0 → 89.0 | 87.3 → 111.4 | ±11.15% → ±9.96% | 20 → 20 | +43.6% |
| geozarr bands | 4.6 → 2.9 | 49.3 → 66.6 | 449.3 → 500.4 | 392.4 → 467.9 | 455.5 → 503.2 | 470.5 → 596.1 | ±17.24% → ±13.02% | 20 → 20 | +11.4% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.3 → 305.5 | 305.3 → 305.5 | 305.4 → 305.6 | 305.7 → 306.0 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.0 | 411.3 → 472.4 | 437.0 → 491.2 | 438.5 → 493.7 | 447.2 → 500.6 | 470.6 → 542.3 | ±1.81% → ±1.57% | 20 → 20 | +12.4% |
| mirrored selection | 1.3 → 1.0 | 716.7 → 992.1 | 757.7 → 1041.5 | 771.8 → 1054.6 | 789.1 → 1065.8 | 899.6 → 1215.7 | ±2.89% → ±2.67% | 20 → 20 | +37.5% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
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
| links=100 | `/stac/indicators/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
| links=10 | `/stac/indicators/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 55 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 55 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 9818K | 206 |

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
