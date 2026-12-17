### Benchmarks

Previous run → this run. Baseline [`3694c83aa6adb4d36b80ab018b965f151c340fad`](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad), 2026-12-15T11:10:00.665Z.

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
| explore item | 213.5 → 165.5 | 3.8 → 4.1 | 4.5 → 5.8 | 5.0 → 7.0 | 4.9 → 6.8 | 10.5 → 17.6 | ±15.94% → ±24.27% | 20 → 20 | = |
| layer datetime | 113.7 → 97.8 | 8.4 → 8.7 | 8.6 → 10.3 | 8.9 → 12.2 | 8.7 → 10.7 | 12.4 → 47.6 | ±5.42% → ±39.46% | 20 → 20 | +19.8% |
| links=1 | 72.1 → 72.4 | 13.1 → 13.1 | 13.3 → 13.4 | 14.0 → 13.9 | 14.0 → 13.9 | 17.2 → 16.2 | ±4.76% → ±3.52% | 20 → 20 | = |
| links=10 | 70.3 → 70.0 | 13.3 → 13.4 | 13.5 → 13.7 | 14.4 → 14.4 | 15.4 → 16.0 | 16.9 → 16.6 | ±4.67% → ±4.12% | 20 → 20 | = |
| links=100 | 62.0 → 57.4 | 15.2 → 15.9 | 15.5 → 17.2 | 16.2 → 17.6 | 17.1 → 18.6 | 18.6 → 21.0 | ±3.54% → ±4.12% | 20 → 20 | = |
| poi selection | 24.9 → 17.6 | 31.6 → 41.8 | 40.9 → 57.3 | 41.2 → 58.0 | 43.9 → 61.3 | 56.4 → 79.5 | ±7.77% → ±7.29% | 20 → 20 | +39.9% |
| vector rendering | 19.3 → 19.3 | 47.2 → 46.9 | 49.3 → 49.9 | 52.7 → 52.8 | 51.0 → 52.1 | 77.0 → 73.8 | ±7.31% → ±6.90% | 20 → 20 | = |
| select indicator | 15.0 → 10.7 | 47.8 → 63.5 | 61.8 → 95.6 | 73.8 → 103.9 | 93.9 → 125.7 | 131.0 → 215.3 | ±16.88% → ±17.65% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.0 | 305.3 → 305.2 | 305.3 → 305.2 | 305.4 → 305.3 | 305.6 → 305.5 | ±0.02% → ±0.02% | 20 → 20 | -0.0% |
| geotiff rendering | 2.3 → 2.2 | 401.4 → 420.7 | 431.0 → 462.8 | 430.8 → 466.2 | 442.6 → 490.3 | 476.0 → 517.9 | ±1.93% → ±3.05% | 20 → 20 | +7.4% |
| geozarr bands | 2.3 → 2.2 | 415.2 → 424.7 | 428.2 → 445.0 | 433.2 → 452.8 | 434.8 → 469.5 | 473.9 → 545.1 | ±1.67% → ±3.24% | 20 → 20 | +3.9% |
| mirrored selection | 1.3 → 1.2 | 716.5 → 798.8 | 761.3 → 830.5 | 765.9 → 842.6 | 780.2 → 856.4 | 841.5 → 948.1 | ±1.98% → ±2.24% | 20 → 20 | +9.1% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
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
| geozarr bands | 0 → 0 | 10 → 10 | 0 → 0 |
| **mirrored selection** | **2 → 2** | **6 → 6** | **338K–644K → 338K–644K** |

<details><summary>urls, totals over 20 runs</summary>

| benchmark | url | requests | fetches | bytes | status |
| --- | --- | --- | --- | --- | --- |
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
