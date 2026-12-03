### Benchmarks

Previous run → this run. Baseline [`6fecc0ab7440aece1e7f2d20533fb2633b142372`](https://github.com/eodash/eodash/commit/6fecc0ab7440aece1e7f2d20533fb2633b142372), 2026-12-03T13:41:25.754Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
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
| date snap | 112.8 → 151.6 | 5.2 → 3.8 | 9.2 → 6.8 | 9.3 → 6.7 | 9.9 → 7.0 | 12.8 → 7.7 | ±9.57% → ±5.48% | 20 → 20 | -26.1% |
| explore item | 166.0 → 194.7 | 4.0 → 3.9 | 6.3 → 4.9 | 6.6 → 5.6 | 6.7 → 5.5 | 16.2 → 12.9 | ±20.46% → ±19.16% | 20 → 20 | -21.6% |
| layer datetime | 112.6 → 105.1 | 8.4 → 8.4 | 8.6 → 8.8 | 9.0 → 10.2 | 8.7 → 10.1 | 12.0 → 23.4 | ±5.11% → ±17.89% | 20 → 20 | = |
| links=1 | 72.0 → 69.3 | 13.0 → 13.0 | 13.3 → 13.6 | 14.0 → 14.6 | 14.7 → 15.8 | 16.6 → 18.0 | ±4.06% → ±5.40% | 20 → 20 | = |
| links=10 | 71.2 → 70.2 | 13.3 → 13.2 | 13.6 → 13.5 | 14.1 → 14.4 | 13.9 → 16.2 | 16.7 → 17.0 | ±3.79% → ±4.99% | 20 → 20 | = |
| links=100 | 60.8 → 59.3 | 15.5 → 15.0 | 16.3 → 17.0 | 16.5 → 17.0 | 17.1 → 18.2 | 18.2 → 20.2 | ±2.56% → ±4.25% | 20 → 20 | = |
| poi selection | 19.3 → 21.6 | 41.5 → 33.0 | 51.4 → 47.2 | 52.5 → 48.0 | 57.3 → 51.2 | 69.9 → 72.2 | ±6.24% → ±9.69% | 20 → 20 | = |
| select indicator | 9.7 → 9.8 | 61.7 → 47.9 | 114.3 → 117.3 | 113.5 → 114.1 | 129.9 → 132.8 | 192.9 → 175.9 | ±14.28% → ±13.52% | 20 → 20 | = |
| vector rendering | 18.4 → 17.3 | 45.8 → 48.1 | 49.5 → 60.4 | 56.3 → 59.3 | 60.4 → 63.4 | 86.5 → 80.0 | ±9.82% → ±7.67% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.8 | 421.8 → 64.4 | 439.2 → 454.3 | 442.3 → 447.8 | 446.0 → 473.2 | 487.2 → 536.8 | ±1.80% → ±9.87% | 20 → 20 | +3.4% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.2 → 305.4 | 305.2 → 305.4 | 305.2 → 305.5 | 305.5 → 305.9 | ±0.02% → ±0.03% | 20 → 20 | +0.1% |
| geotiff rendering | 2.3 → 2.1 | 415.1 → 470.8 | 435.7 → 486.5 | 437.4 → 485.7 | 447.6 → 491.9 | 468.9 → 510.8 | ±1.52% → ±1.12% | 20 → 20 | +11.7% |
| mirrored selection | 1.2 → 1.2 | 785.3 → 791.3 | 834.0 → 844.6 | 853.6 → 864.2 | 875.9 → 909.0 | 1005.6 → 1012.4 | ±3.08% → ±3.79% | 20 → 20 | = |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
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
