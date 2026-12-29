### Benchmarks

Previous run → this run. Baseline [`6d2eb68ec07169c90b3e8606d93b78d2687dbd47`](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47), 2026-12-22T15:06:36.022Z.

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
| explore item | 184.5 → 224.0 | 4.0 → 3.3 | 5.6 → 4.1 | 6.0 → 4.9 | 6.7 → 5.1 | 13.2 → 11.0 | ±18.88% → ±18.89% | 20 → 20 | -27.7% |
| date snap | 114.0 → 135.1 | 3.0 → 6.2 | 9.8 → 6.8 | 9.5 → 7.7 | 10.2 → 9.7 | 12.1 → 10.4 | ±8.59% → ±10.55% | 20 → 20 | -31.5% |
| layer datetime | 104.3 → 112.2 | 8.5 → 8.5 | 8.7 → 8.7 | 11.1 → 9.0 | 9.8 → 9.1 | 37.6 → 11.2 | ±32.74% → ±3.96% | 20 → 20 | = |
| links=1 | 70.6 → 69.9 | 13.1 → 13.0 | 13.4 → 13.5 | 14.3 → 14.4 | 15.8 → 15.8 | 17.0 → 16.9 | ±4.69% → ±4.75% | 20 → 20 | = |
| links=10 | 72.8 → 67.6 | 13.3 → 13.3 | 13.5 → 14.8 | 13.8 → 14.9 | 13.6 → 16.3 | 15.7 → 17.6 | ±2.38% → ±4.73% | 20 → 20 | +9.3% |
| links=100 | 62.0 → 59.9 | 15.1 → 15.4 | 15.5 → 16.7 | 16.2 → 16.8 | 16.7 → 17.7 | 18.8 → 18.7 | ±3.55% → ±3.18% | 20 → 20 | = |
| poi selection | 23.9 → 23.5 | 31.5 → 29.9 | 43.8 → 43.0 | 43.5 → 44.6 | 47.3 → 51.4 | 60.0 → 66.3 | ±9.33% → ±10.44% | 20 → 20 | = |
| vector rendering | 19.1 → 19.3 | 47.7 → 47.4 | 48.9 → 49.0 | 53.9 → 52.8 | 52.1 → 52.0 | 89.4 → 79.2 | ±9.93% → ±7.73% | 20 → 20 | = |
| select indicator | 13.7 → 14.2 | 48.4 → 49.3 | 62.4 → 70.6 | 84.3 → 77.9 | 113.6 → 103.8 | 173.1 → 123.9 | ±20.52% → ±15.86% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.1 | 305.3 → 305.4 | 305.3 → 305.4 | 305.4 → 305.4 | 305.7 → 306.3 | ±0.02% → ±0.04% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 399.1 → 403.1 | 432.9 → 439.1 | 440.1 → 446.8 | 452.2 → 453.8 | 485.2 → 496.0 | ±2.52% → ±2.85% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.3 | 417.2 → 417.2 | 439.8 → 438.0 | 439.2 → 441.6 | 445.8 → 446.4 | 456.8 → 489.2 | ±1.09% → ±1.89% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 693.8 → 702.2 | 745.8 → 733.8 | 757.5 → 744.6 | 775.3 → 748.5 | 850.5 → 843.2 | ±2.82% → ±2.51% | 20 → 20 | = |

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
| geozarr bands | 0 → 0 | 10–11 → 10 | 0 → 0 |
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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11346K | 206 |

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
