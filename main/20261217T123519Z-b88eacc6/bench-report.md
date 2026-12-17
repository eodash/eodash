### Benchmarks

Previous run → this run. Baseline [`3694c83aa6adb4d36b80ab018b965f151c340fad`](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad), 2026-12-15T11:10:00.665Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- geozarr bands: dragging a band rebuilds the source
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 213.5 → 135.4 | 3.8 → 5.3 | 4.5 → 7.0 | 5.0 → 8.2 | 4.9 → 9.1 | 10.5 → 17.9 | ±15.94% → ±18.83% | 20 → 20 | +57.3% |
| date snap | 144.1 → 99.8 | 6.0 → 5.3 | 6.6 → 11.8 | 7.1 → 11.0 | 7.4 → 12.7 | 9.9 → 20.1 | ±7.22% → ±15.02% | 20 → 20 | +77.4% |
| layer datetime | 113.7 → 93.6 | 8.4 → 8.8 | 8.6 → 9.7 | 8.9 → 12.5 | 8.7 → 12.6 | 12.4 → 42.0 | ±5.42% → ±32.71% | 20 → 20 | +12.2% |
| links=1 | 72.1 → 64.9 | 13.1 → 13.3 | 13.3 → 16.7 | 14.0 → 15.6 | 14.0 → 16.9 | 17.2 → 17.9 | ±4.76% → ±5.18% | 20 → 20 | +25.6% |
| links=10 | 70.3 → 66.1 | 13.3 → 13.7 | 13.5 → 14.8 | 14.4 → 15.3 | 15.4 → 16.8 | 16.9 → 17.4 | ±4.67% → ±4.54% | 20 → 20 | = |
| links=100 | 62.0 → 54.0 | 15.2 → 16.5 | 15.5 → 18.6 | 16.2 → 18.6 | 17.1 → 19.1 | 18.6 → 20.7 | ±3.54% → ±2.69% | 20 → 20 | +19.9% |
| poi selection | 24.9 → 15.7 | 31.6 → 43.5 | 40.9 → 65.3 | 41.2 → 66.6 | 43.9 → 70.3 | 56.4 → 104.0 | ±7.77% → ±10.65% | 20 → 20 | +59.6% |
| geozarr bands | 2.3 → 4.6 | 415.2 → 47.5 | 428.2 → 434.2 | 433.2 → 391.0 | 434.8 → 452.9 | 473.9 → 523.2 | ±1.67% → ±17.46% | 20 → 20 | = |
| vector rendering | 19.3 → 16.7 | 47.2 → 49.0 | 49.3 → 58.6 | 52.7 → 60.8 | 51.0 → 65.8 | 77.0 → 77.9 | ±7.31% → ±6.73% | 20 → 20 | = |
| select indicator | 15.0 → 8.7 | 47.8 → 64.0 | 61.8 → 122.3 | 73.8 → 122.2 | 93.9 → 141.3 | 131.0 → 158.7 | ±16.88% → ±10.66% | 20 → 20 | +97.8% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.2 | 305.3 → 305.3 | 305.4 → 305.4 | 305.6 → 305.7 | ±0.02% → ±0.03% | 20 → 20 | -0.0% |
| geotiff rendering | 2.3 → 2.2 | 401.4 → 422.6 | 431.0 → 448.8 | 430.8 → 467.7 | 442.6 → 471.2 | 476.0 → 647.8 | ±1.93% → ±5.58% | 20 → 20 | +4.1% |
| mirrored selection | 1.3 → 1.1 | 716.5 → 807.0 | 761.3 → 851.4 | 765.9 → 877.7 | 780.2 → 917.8 | 841.5 → 1031.7 | ±1.98% → ±3.29% | 20 → 20 | +11.8% |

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
| **geozarr bands** | **0 → 0** | **10 → 1–10** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 51 | 0 | 200, 206 |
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
