### Benchmarks

Previous run → this run. Baseline [`eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4`](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4), 2026-12-01T15:21:08.448Z.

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
| explore item | 209.2 → 166.0 | 3.2 → 4.0 | 4.6 → 6.3 | 5.4 → 6.6 | 5.4 → 6.7 | 12.7 → 16.2 | ±21.40% → ±20.46% | 20 → 20 | = |
| date snap | 139.5 → 112.8 | 3.4 → 5.2 | 6.8 → 9.2 | 7.7 → 9.3 | 9.8 → 9.9 | 10.5 → 12.8 | ±11.67% → ±9.57% | 20 → 20 | = |
| layer datetime | 98.0 → 112.6 | 8.5 → 8.4 | 8.9 → 8.6 | 12.1 → 9.0 | 12.5 → 8.7 | 42.6 → 12.0 | ±34.93% → ±5.11% | 20 → 20 | -2.8% |
| links=1 | 70.8 → 72.0 | 13.2 → 13.0 | 13.4 → 13.3 | 14.3 → 14.0 | 15.8 → 14.7 | 17.2 → 16.6 | ±5.17% → ±4.06% | 20 → 20 | = |
| links=10 | 69.2 → 71.2 | 13.3 → 13.3 | 13.8 → 13.6 | 14.6 → 14.1 | 15.9 → 13.9 | 17.3 → 16.7 | ±4.39% → ±3.79% | 20 → 20 | = |
| links=100 | 56.0 → 60.8 | 15.4 → 15.5 | 18.1 → 16.3 | 18.0 → 16.5 | 18.5 → 17.1 | 22.5 → 18.2 | ±4.55% → ±2.56% | 20 → 20 | = |
| poi selection | 26.6 → 19.3 | 26.9 → 41.5 | 34.4 → 51.4 | 39.7 → 52.5 | 49.8 → 57.3 | 58.4 → 69.9 | ±11.98% → ±6.24% | 20 → 20 | = |
| vector rendering | 18.5 → 18.4 | 48.3 → 45.8 | 50.2 → 49.5 | 55.3 → 56.3 | 60.9 → 60.4 | 71.7 → 86.5 | ±7.51% → ±9.82% | 20 → 20 | = |
| select indicator | 18.5 → 9.7 | 31.6 → 61.7 | 58.5 → 114.3 | 57.3 → 113.5 | 66.0 → 129.9 | 87.3 → 192.9 | ±11.15% → ±14.28% | 20 → 20 | +95.1% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.3 → 305.2 | 305.3 → 305.2 | 305.4 → 305.2 | 305.7 → 305.5 | ±0.03% → ±0.02% | 20 → 20 | -0.0% |
| geotiff rendering | 2.3 → 2.3 | 411.3 → 415.1 | 437.0 → 435.7 | 438.5 → 437.4 | 447.2 → 447.6 | 470.6 → 468.9 | ±1.81% → ±1.52% | 20 → 20 | = |
| geozarr bands | 4.6 → 2.3 | 49.3 → 421.8 | 449.3 → 439.2 | 392.4 → 442.3 | 455.5 → 446.0 | 470.5 → 487.2 | ±17.24% → ±1.80% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.2 | 716.7 → 785.3 | 757.7 → 834.0 | 771.8 → 853.6 | 789.1 → 875.9 | 899.6 → 1005.6 | ±2.89% → ±3.08% | 20 → 20 | +10.1% |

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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11652K | 206 |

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
