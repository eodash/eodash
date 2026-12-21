### Benchmarks

Previous run → this run. Baseline [`3f77dcb3bd60cd21e5b74f7a47e5ded972460819`](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819), 2026-12-21T12:27:06.866Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 187.1 → 179.6 | 3.7 → 3.2 | 5.3 → 5.6 | 5.9 → 6.1 | 6.0 → 6.5 | 15.0 → 14.5 | ±21.71% → ±19.57% | 20 → 20 | = |
| date snap | 104.8 → 114.4 | 7.4 → 5.0 | 9.4 → 9.2 | 9.8 → 9.4 | 10.5 → 10.9 | 14.0 → 15.6 | ±8.41% → ±12.94% | 20 → 20 | = |
| layer datetime | 98.6 → 107.6 | 8.7 → 8.5 | 8.8 → 8.8 | 11.8 → 9.6 | 11.7 → 9.2 | 39.7 → 16.3 | ±32.74% → ±10.18% | 20 → 20 | = |
| links=1 | 69.3 → 69.9 | 13.2 → 13.1 | 13.5 → 13.4 | 14.6 → 14.5 | 16.4 → 15.6 | 16.9 → 17.8 | ±4.83% → ±5.44% | 20 → 20 | = |
| links=10 | 69.4 → 69.4 | 13.5 → 13.5 | 13.7 → 13.7 | 14.5 → 14.5 | 15.5 → 16.0 | 17.2 → 16.9 | ±4.33% → ±4.20% | 20 → 20 | = |
| links=100 | 54.4 → 58.3 | 15.9 → 15.6 | 18.8 → 17.5 | 18.4 → 17.3 | 19.0 → 18.3 | 19.4 → 20.1 | ±2.71% → ±3.94% | 20 → 20 | -6.6% |
| poi selection | 18.0 → 18.8 | 43.7 → 40.8 | 54.3 → 52.2 | 57.5 → 54.5 | 61.9 → 56.8 | 95.8 → 74.0 | ±10.47% → ±7.57% | 20 → 20 | = |
| vector rendering | 18.1 → 18.2 | 46.9 → 46.5 | 52.8 → 50.7 | 57.1 → 56.4 | 58.9 → 61.6 | 95.5 → 84.5 | ±10.50% → ±8.90% | 20 → 20 | = |
| geozarr bands | 4.7 → 3.4 | 45.7 → 71.2 | 440.0 → 438.9 | 382.8 → 411.9 | 446.4 → 448.3 | 453.1 → 576.2 | ±17.20% → ±13.85% | 20 → 20 | = |
| select indicator | 8.8 → 9.2 | 67.9 → 75.3 | 122.8 → 112.3 | 118.7 → 111.0 | 128.2 → 118.9 | 153.4 → 144.8 | ±8.80% → ±7.00% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.0 | 305.2 → 305.2 | 305.2 → 305.2 | 305.3 → 305.3 | 305.5 → 305.5 | ±0.02% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 417.5 → 411.1 | 434.4 → 450.4 | 439.3 → 453.0 | 446.3 → 462.6 | 487.7 → 531.4 | ±2.07% → ±3.02% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.2 | 797.5 → 801.3 | 837.2 → 829.9 | 846.5 → 847.6 | 855.4 → 860.6 | 947.3 → 973.4 | ±2.18% → ±2.74% | 20 → 20 | = |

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
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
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
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 54 | 0 | 200, 206 |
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
