### Benchmarks

Previous run → this run. Baseline [`3f77dcb3bd60cd21e5b74f7a47e5ded972460819`](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819), 2026-12-21T12:27:06.866Z.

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
| explore item | 187.1 → 214.8 | 3.7 → 3.9 | 5.3 → 4.6 | 5.9 → 4.7 | 6.0 → 5.0 | 15.0 → 6.0 | ±21.71% → ±6.42% | 20 → 20 | = |
| date snap | 104.8 → 132.6 | 7.4 → 6.1 | 9.4 → 7.1 | 9.8 → 7.9 | 10.5 → 9.8 | 14.0 → 11.6 | ±8.41% → ±10.96% | 20 → 20 | -25.0% |
| layer datetime | 98.6 → 109.2 | 8.7 → 8.5 | 8.8 → 8.6 | 11.8 → 10.5 | 11.7 → 8.7 | 39.7 → 35.6 | ±32.74% → ±32.55% | 20 → 20 | -1.7% |
| links=1 | 69.3 → 69.6 | 13.2 → 13.2 | 13.5 → 13.5 | 14.6 → 14.5 | 16.4 → 15.9 | 16.9 → 16.9 | ±4.83% → ±4.93% | 20 → 20 | = |
| links=10 | 69.4 → 68.5 | 13.5 → 13.3 | 13.7 → 13.7 | 14.5 → 14.8 | 15.5 → 16.7 | 17.2 → 17.2 | ±4.33% → ±5.05% | 20 → 20 | = |
| links=100 | 54.4 → 58.2 | 15.9 → 15.3 | 18.8 → 17.8 | 18.4 → 17.3 | 19.0 → 19.1 | 19.4 → 19.5 | ±2.71% → ±4.50% | 20 → 20 | -5.6% |
| poi selection | 18.0 → 24.2 | 43.7 → 31.1 | 54.3 → 42.5 | 57.5 → 42.3 | 61.9 → 45.1 | 95.8 → 57.6 | ±10.47% → ±7.25% | 20 → 20 | -21.9% |
| vector rendering | 18.1 → 19.0 | 46.9 → 47.6 | 52.8 → 49.0 | 57.1 → 53.6 | 58.9 → 54.2 | 95.5 → 71.6 | ±10.50% → ±6.97% | 20 → 20 | = |
| select indicator | 8.8 → 12.9 | 67.9 → 49.1 | 122.8 → 75.6 | 118.7 → 83.2 | 128.2 → 102.6 | 153.4 → 134.5 | ±8.80% → ±13.15% | 20 → 20 | -38.4% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.2 → 305.3 | 305.2 → 305.3 | 305.3 → 305.4 | 305.5 → 305.7 | ±0.02% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 417.5 → 403.3 | 434.4 → 441.5 | 439.3 → 442.7 | 446.3 → 458.5 | 487.7 → 476.7 | ±2.07% → ±2.19% | 20 → 20 | = |
| geozarr bands | 4.7 → 2.3 | 45.7 → 419.3 | 440.0 → 437.9 | 382.8 → 439.2 | 446.4 → 440.7 | 453.1 → 495.5 | ±17.20% → ±1.84% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.3 | 797.5 → 717.8 | 837.2 → 752.8 | 846.5 → 770.7 | 855.4 → 780.8 | 947.3 → 937.8 | ±2.18% → ±3.49% | 20 → 20 | -10.1% |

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
