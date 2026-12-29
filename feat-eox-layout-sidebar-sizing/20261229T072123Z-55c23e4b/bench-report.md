### Benchmarks

Previous run → this run. Baseline [`6d2eb68ec07169c90b3e8606d93b78d2687dbd47`](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47), 2026-12-22T15:06:36.022Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 114.0 → 141.1 | 3.0 → 3.7 | 9.8 → 7.0 | 9.5 → 7.6 | 10.2 → 8.6 | 12.1 → 12.0 | ±8.59% → ±11.98% | 20 → 20 | -28.9% |
| explore item | 184.5 → 220.1 | 4.0 → 3.8 | 5.6 → 4.5 | 6.0 → 4.8 | 6.7 → 4.7 | 13.2 → 9.3 | ±18.88% → ±13.46% | 20 → 20 | = |
| layer datetime | 104.3 → 114.6 | 8.5 → 8.4 | 8.7 → 8.6 | 11.1 → 8.7 | 9.8 → 8.7 | 37.6 → 10.3 | ±32.74% → ±2.52% | 20 → 20 | = |
| links=1 | 70.6 → 73.6 | 13.1 → 13.1 | 13.4 → 13.2 | 14.3 → 13.6 | 15.8 → 13.4 | 17.0 → 16.4 | ±4.69% → ±3.38% | 20 → 20 | = |
| links=10 | 72.8 → 71.3 | 13.3 → 13.2 | 13.5 → 13.5 | 13.8 → 14.1 | 13.6 → 14.0 | 15.7 → 16.8 | ±2.38% → ±4.29% | 20 → 20 | = |
| links=100 | 62.0 → 61.4 | 15.1 → 15.1 | 15.5 → 16.0 | 16.2 → 16.4 | 16.7 → 16.8 | 18.8 → 19.0 | ±3.55% → ±3.58% | 20 → 20 | = |
| poi selection | 23.9 → 22.4 | 31.5 → 33.0 | 43.8 → 45.3 | 43.5 → 45.4 | 47.3 → 49.8 | 60.0 → 54.6 | ±9.33% → ±6.01% | 20 → 20 | = |
| select indicator | 13.7 → 14.7 | 48.4 → 45.9 | 62.4 → 63.8 | 84.3 → 78.5 | 113.6 → 105.8 | 173.1 → 162.5 | ±20.52% → ±20.68% | 20 → 20 | = |
| vector rendering | 19.1 → 19.1 | 47.7 → 47.7 | 48.9 → 49.5 | 53.9 → 53.0 | 52.1 → 55.4 | 89.4 → 69.7 | ±9.93% → ±5.91% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.2 | 305.3 → 305.4 | 305.3 → 305.4 | 305.4 → 305.5 | 305.7 → 305.8 | ±0.02% → ±0.03% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.3 | 417.2 → 404.5 | 439.8 → 430.0 | 439.2 → 429.4 | 445.8 → 438.7 | 456.8 → 464.0 | ±1.09% → ±1.65% | 20 → 20 | -2.2% |
| geotiff rendering | 2.3 → 2.3 | 399.1 → 413.6 | 432.9 → 445.5 | 440.1 → 441.3 | 452.2 → 451.6 | 485.2 → 468.0 | ±2.52% → ±1.64% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 693.8 → 704.9 | 745.8 → 744.6 | 757.5 → 748.7 | 775.3 → 758.9 | 850.5 → 822.1 | ±2.82% → ±1.86% | 20 → 20 | = |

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
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geozarr bands | 0 → 0 | 10–11 → 10 | 0 → 0 |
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
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 60 | 0 | 200, 206 |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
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
