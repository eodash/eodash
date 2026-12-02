### Benchmarks

Previous run → this run. Baseline [`eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4`](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4), 2026-12-01T15:21:08.448Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=10, links=1, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 139.5 → 126.6 | 3.4 → 4.1 | 6.8 → 7.9 | 7.7 → 8.7 | 9.8 → 8.9 | 10.5 → 19.9 | ±11.67% → ±18.95% | 20 → 20 | = |
| explore item | 209.2 → 150.1 | 3.2 → 5.1 | 4.6 → 6.8 | 5.4 → 6.8 | 5.4 → 7.4 | 12.7 → 9.2 | ±21.40% → ±7.08% | 20 → 20 | +46.7% |
| layer datetime | 98.0 → 104.3 | 8.5 → 8.6 | 8.9 → 8.9 | 12.1 → 10.8 | 12.5 → 9.3 | 42.6 → 34.2 | ±34.93% → ±29.37% | 20 → 20 | = |
| links=10 | 69.2 → 66.8 | 13.3 → 13.5 | 13.8 → 14.1 | 14.6 → 15.1 | 15.9 → 16.5 | 17.3 → 18.1 | ±4.39% → ±4.88% | 20 → 20 | = |
| links=1 | 70.8 → 66.4 | 13.2 → 13.5 | 13.4 → 14.0 | 14.3 → 15.5 | 15.8 → 16.5 | 17.2 → 26.1 | ±5.17% → ±9.92% | 20 → 20 | = |
| links=100 | 56.0 → 55.6 | 15.4 → 15.8 | 18.1 → 18.2 | 18.0 → 18.1 | 18.5 → 18.7 | 22.5 → 20.6 | ±4.55% → ±3.00% | 20 → 20 | = |
| poi selection | 26.6 → 22.6 | 26.9 → 27.2 | 34.4 → 47.3 | 39.7 → 47.3 | 49.8 → 55.7 | 58.4 → 67.3 | ±11.98% → ±11.67% | 20 → 20 | = |
| select indicator | 18.5 → 15.4 | 31.6 → 33.3 | 58.5 → 72.2 | 57.3 → 74.6 | 66.0 → 82.7 | 87.3 → 148.1 | ±11.15% → ±19.08% | 20 → 20 | +23.3% |
| vector rendering | 18.5 → 18.7 | 48.3 → 45.3 | 50.2 → 48.9 | 55.3 → 56.1 | 60.9 → 56.4 | 71.7 → 107.3 | ±7.51% → ±13.30% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.3 → 305.3 | 305.3 → 305.4 | 305.4 → 305.5 | 305.7 → 306.9 | ±0.03% → ±0.07% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.4 | 411.3 → 395.5 | 437.0 → 417.2 | 438.5 → 417.0 | 447.2 → 426.3 | 470.6 → 453.4 | ±1.81% → ±1.71% | 20 → 20 | = |
| geozarr bands | 4.6 → 2.4 | 49.3 → 402.0 | 449.3 → 419.6 | 392.4 → 424.6 | 455.5 → 432.9 | 470.5 → 478.8 | ±17.24% → ±2.34% | 20 → 20 | -6.6% |
| mirrored selection | 1.3 → 1.4 | 716.7 → 643.9 | 757.7 → 681.4 | 771.8 → 698.6 | 789.1 → 715.7 | 899.6 → 815.1 | ±2.89% → ±3.18% | 20 → 20 | -10.1% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **poi selection** | **2 → 3** | **1 → 1** | **0 → 0** |
| **select indicator** | **7 → 8** | **1 → 1** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |
| **mirrored selection** | **2 → 3** | **6 → 6** | **338K–644K → 338K–644K** |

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
| links=10 | `/stac/indicators/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| links=1 | `/stac/indicators/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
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
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11041K | 206 |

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
