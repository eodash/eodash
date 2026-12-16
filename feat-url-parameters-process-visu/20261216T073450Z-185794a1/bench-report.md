### Benchmarks

Previous run → this run. Baseline [`3694c83aa6adb4d36b80ab018b965f151c340fad`](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad), 2026-12-15T11:10:00.665Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 213.5 → 206.3 | 3.8 → 3.7 | 4.5 → 4.9 | 5.0 → 5.0 | 4.9 → 5.7 | 10.5 → 6.7 | ±15.94% → ±8.79% | 20 → 20 | = |
| date snap | 144.1 → 124.7 | 6.0 → 6.6 | 6.6 → 7.3 | 7.1 → 8.7 | 7.4 → 8.3 | 9.9 → 19.5 | ±7.22% → ±18.07% | 20 → 20 | = |
| layer datetime | 113.7 → 104.2 | 8.4 → 8.6 | 8.6 → 8.8 | 8.9 → 9.7 | 8.7 → 10.9 | 12.4 → 12.1 | ±5.42% → ±6.13% | 20 → 20 | +2.3% |
| links=1 | 72.1 → 68.0 | 13.1 → 13.2 | 13.3 → 14.3 | 14.0 → 14.9 | 14.0 → 15.8 | 17.2 → 20.6 | ±4.76% → ±6.58% | 20 → 20 | = |
| links=10 | 70.3 → 69.5 | 13.3 → 13.3 | 13.5 → 13.7 | 14.4 → 14.5 | 15.4 → 15.5 | 16.9 → 18.1 | ±4.67% → ±4.83% | 20 → 20 | = |
| links=100 | 62.0 → 54.7 | 15.2 → 15.7 | 15.5 → 17.8 | 16.2 → 18.8 | 17.1 → 19.1 | 18.6 → 27.2 | ±3.54% → ±8.70% | 20 → 20 | +14.8% |
| poi selection | 24.9 → 18.4 | 31.6 → 44.6 | 40.9 → 51.6 | 41.2 → 56.2 | 43.9 → 59.0 | 56.4 → 92.3 | ±7.77% → ±10.30% | 20 → 20 | +25.9% |
| vector rendering | 19.3 → 18.4 | 47.2 → 47.8 | 49.3 → 51.6 | 52.7 → 56.0 | 51.0 → 59.5 | 77.0 → 88.2 | ±7.31% → ±9.19% | 20 → 20 | = |
| select indicator | 15.0 → 10.9 | 47.8 → 63.5 | 61.8 → 93.4 | 73.8 → 98.0 | 93.9 → 116.1 | 131.0 → 145.8 | ±16.88% → ±11.74% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.9 | 415.2 → 67.4 | 428.2 → 441.5 | 433.2 → 424.3 | 434.8 → 445.3 | 473.9 → 457.8 | ±1.67% → ±9.30% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.2 | 305.3 → 305.2 | 305.4 → 305.2 | 305.6 → 305.3 | ±0.02% → ±0.01% | 20 → 20 | -0.0% |
| geotiff rendering | 2.3 → 2.3 | 401.4 → 414.3 | 431.0 → 443.2 | 430.8 → 444.7 | 442.6 → 448.1 | 476.0 → 546.0 | ±1.93% → ±3.31% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.2 | 716.5 → 801.7 | 761.3 → 834.6 | 765.9 → 853.2 | 780.2 → 862.3 | 841.5 → 949.2 | ±1.98% → ±2.44% | 20 → 20 | +9.6% |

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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11958K | 206 |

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
