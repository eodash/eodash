### Benchmarks

Previous run → this run. Baseline [`6fecc0ab7440aece1e7f2d20533fb2633b142372`](https://github.com/eodash/eodash/commit/6fecc0ab7440aece1e7f2d20533fb2633b142372), 2026-12-03T13:41:25.754Z.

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
| explore item | 166.0 → 144.8 | 4.0 → 5.2 | 6.3 → 6.5 | 6.6 → 7.7 | 6.7 → 7.3 | 16.2 → 19.1 | ±20.46% → ±21.72% | 20 → 20 | = |
| date snap | 112.8 → 107.0 | 5.2 → 5.2 | 9.2 → 9.0 | 9.3 → 10.6 | 9.9 → 12.3 | 12.8 → 24.5 | ±9.57% → ±20.43% | 20 → 20 | = |
| layer datetime | 112.6 → 94.3 | 8.4 → 8.6 | 8.6 → 10.3 | 9.0 → 12.4 | 8.7 → 12.1 | 12.0 → 43.0 | ±5.11% → ±33.91% | 20 → 20 | +20.3% |
| links=1 | 72.0 → 60.2 | 13.0 → 13.7 | 13.3 → 17.0 | 14.0 → 16.8 | 14.7 → 17.2 | 16.6 → 21.6 | ±4.06% → ±5.10% | 20 → 20 | +27.8% |
| links=10 | 71.2 → 62.1 | 13.3 → 14.1 | 13.6 → 16.5 | 14.1 → 16.3 | 13.9 → 17.3 | 16.7 → 19.9 | ±3.79% → ±4.81% | 20 → 20 | +21.7% |
| links=100 | 60.8 → 53.9 | 15.5 → 16.3 | 16.3 → 18.7 | 16.5 → 18.6 | 17.1 → 19.0 | 18.2 → 20.9 | ±2.56% → ±2.75% | 20 → 20 | +15.4% |
| poi selection | 19.3 → 17.3 | 41.5 → 43.6 | 51.4 → 60.9 | 52.5 → 59.7 | 57.3 → 64.9 | 69.9 → 80.2 | ±6.24% → ±8.89% | 20 → 20 | +18.6% |
| vector rendering | 18.4 → 17.4 | 45.8 → 46.6 | 49.5 → 57.7 | 56.3 → 58.6 | 60.4 → 63.6 | 86.5 → 80.2 | ±9.82% → ±7.41% | 20 → 20 | = |
| select indicator | 9.7 → 8.0 | 61.7 → 98.7 | 114.3 → 125.1 | 113.5 → 128.8 | 129.9 → 128.6 | 192.9 → 191.6 | ±14.28% → ±8.27% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.2 → 305.2 | 305.2 → 305.3 | 305.2 → 305.4 | 305.5 → 305.7 | ±0.02% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 415.1 → 424.3 | 435.7 → 455.3 | 437.4 → 450.9 | 447.6 → 461.8 | 468.9 → 471.6 | ±1.52% → ±1.50% | 20 → 20 | +4.5% |
| geozarr bands | 2.3 → 2.2 | 421.8 → 432.6 | 439.2 → 452.0 | 442.3 → 455.4 | 446.0 → 460.6 | 487.2 → 497.7 | ±1.80% → ±1.70% | 20 → 20 | +2.9% |
| mirrored selection | 1.2 → 1.1 | 785.3 → 830.7 | 834.0 → 863.2 | 853.6 → 880.3 | 875.9 → 892.0 | 1005.6 → 1068.7 | ±3.08% → ±3.38% | 20 → 20 | = |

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
| geozarr bands | 0 → 0 | 10 → 10 | 0 → 0 |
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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 12569K | 206 |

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
