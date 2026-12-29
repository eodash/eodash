### Benchmarks

Previous run → this run. Baseline [`6d2eb68ec07169c90b3e8606d93b78d2687dbd47`](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47), 2026-12-22T15:06:36.022Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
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
| date snap | 114.0 → 107.5 | 3.0 → 3.8 | 9.8 → 10.2 | 9.5 → 9.9 | 10.2 → 10.4 | 12.1 → 14.8 | ±8.59% → ±9.73% | 20 → 20 | = |
| explore item | 184.5 → 191.0 | 4.0 → 4.0 | 5.6 → 4.9 | 6.0 → 6.1 | 6.7 → 6.5 | 13.2 → 16.3 | ±18.88% → ±26.30% | 20 → 20 | = |
| layer datetime | 104.3 → 107.9 | 8.5 → 8.5 | 8.7 → 8.7 | 11.1 → 10.8 | 9.8 → 8.8 | 37.6 → 38.9 | ±32.74% → ±35.51% | 20 → 20 | = |
| links=1 | 70.6 → 68.1 | 13.1 → 13.2 | 13.4 → 14.5 | 14.3 → 14.8 | 15.8 → 16.4 | 17.0 → 16.8 | ±4.69% → ±4.92% | 20 → 20 | = |
| links=10 | 72.8 → 70.3 | 13.3 → 13.4 | 13.5 → 13.5 | 13.8 → 14.4 | 13.6 → 14.3 | 15.7 → 18.0 | ±2.38% → ±5.13% | 20 → 20 | = |
| links=100 | 62.0 → 57.7 | 15.1 → 15.6 | 15.5 → 17.6 | 16.2 → 17.4 | 16.7 → 18.1 | 18.8 → 19.3 | ±3.55% → ±2.97% | 20 → 20 | = |
| poi selection | 23.9 → 23.1 | 31.5 → 33.2 | 43.8 → 44.0 | 43.5 → 44.6 | 47.3 → 48.4 | 60.0 → 61.7 | ±9.33% → ±8.84% | 20 → 20 | = |
| vector rendering | 19.1 → 19.0 | 47.7 → 46.4 | 48.9 → 49.3 | 53.9 → 54.5 | 52.1 → 54.1 | 89.4 → 97.2 | ±9.93% → ±11.11% | 20 → 20 | = |
| select indicator | 13.7 → 10.5 | 48.4 → 56.5 | 62.4 → 97.5 | 84.3 → 101.5 | 113.6 → 114.6 | 173.1 → 162.5 | ±20.52% → ±11.96% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.2 | 305.3 → 305.5 | 305.3 → 305.5 | 305.4 → 305.6 | 305.7 → 305.8 | ±0.02% → ±0.02% | 20 → 20 | +0.0% |
| geotiff rendering | 2.3 → 2.3 | 399.1 → 409.5 | 432.9 → 445.4 | 440.1 → 442.9 | 452.2 → 461.8 | 485.2 → 476.2 | ±2.52% → ±2.42% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.2 | 417.2 → 433.9 | 439.8 → 447.1 | 439.2 → 449.9 | 445.8 → 453.8 | 456.8 → 494.3 | ±1.09% → ±1.54% | 20 → 20 | +1.7% |
| mirrored selection | 1.3 → 1.3 | 693.8 → 744.7 | 745.8 → 770.9 | 757.5 → 787.2 | 775.3 → 807.9 | 850.5 → 880.3 | ±2.82% → ±2.44% | 20 → 20 | = |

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
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| geozarr bands | 0 → 0 | 10–11 → 10 | 0 → 0 |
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
