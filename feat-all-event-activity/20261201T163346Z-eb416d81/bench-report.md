### Benchmarks

Previous run → this run. Baseline [`eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4`](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4), 2026-12-01T15:21:08.448Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- select indicator: loads a multi-collection indicator and its widgets
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 209.2 → 206.3 | 3.2 → 3.7 | 4.6 → 4.9 | 5.4 → 4.9 | 5.4 → 5.4 | 12.7 → 6.0 | ±21.40% → ±6.49% | 20 → 20 | = |
| date snap | 139.5 → 125.6 | 3.4 → 6.1 | 6.8 → 8.3 | 7.7 → 8.3 | 9.8 → 9.9 | 10.5 → 10.5 | ±11.67% → ±9.52% | 20 → 20 | = |
| layer datetime | 98.0 → 114.5 | 8.5 → 8.5 | 8.9 → 8.7 | 12.1 → 8.7 | 12.5 → 8.7 | 42.6 → 9.5 | ±34.93% → ±1.44% | 20 → 20 | = |
| links=1 | 70.8 → 71.9 | 13.2 → 13.1 | 13.4 → 13.3 | 14.3 → 14.0 | 15.8 → 15.0 | 17.2 → 16.6 | ±5.17% → ±4.17% | 20 → 20 | = |
| links=10 | 69.2 → 71.3 | 13.3 → 13.3 | 13.8 → 13.5 | 14.6 → 14.1 | 15.9 → 14.4 | 17.3 → 17.1 | ±4.39% → ±3.92% | 20 → 20 | = |
| links=100 | 56.0 → 62.1 | 15.4 → 15.2 | 18.1 → 15.5 | 18.0 → 16.2 | 18.5 → 17.2 | 22.5 → 17.9 | ±4.55% → ±2.87% | 20 → 20 | -14.6% |
| select indicator | 18.5 → 19.4 | 31.6 → 28.2 | 58.5 → 50.8 | 57.3 → 58.7 | 66.0 → 66.8 | 87.3 → 124.1 | ±11.15% → ±19.28% | 20 → 20 | = |
| poi selection | 26.6 → 22.6 | 26.9 → 28.5 | 34.4 → 46.7 | 39.7 → 47.9 | 49.8 → 54.0 | 58.4 → 86.8 | ±11.98% → ±14.29% | 20 → 20 | = |
| vector rendering | 18.5 → 19.3 | 48.3 → 48.1 | 50.2 → 49.1 | 55.3 → 52.9 | 60.9 → 51.3 | 71.7 → 81.4 | ±7.51% → ±8.05% | 20 → 20 | = |
| geozarr bands | 4.6 → 4.6 | 49.3 → 48.3 | 449.3 → 437.9 | 392.4 → 388.5 | 455.5 → 445.9 | 470.5 → 535.0 | ±17.24% → ±17.37% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.3 → 305.4 | 305.3 → 305.4 | 305.4 → 305.5 | 305.7 → 305.7 | ±0.03% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 411.3 → 420.2 | 437.0 → 433.1 | 438.5 → 444.5 | 447.2 → 449.7 | 470.6 → 520.8 | ±1.81% → ±2.89% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 716.7 → 726.0 | 757.7 → 752.1 | 771.8 → 758.2 | 789.1 → 773.4 | 899.6 → 838.7 | ±2.89% → ±1.81% | 20 → 20 | = |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **select indicator** | **7 → 8** | **1 → 1** | **0 → 0** |
| **poi selection** | **2 → 3** | **1 → 1** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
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
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 51 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 10735K | 206 |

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
