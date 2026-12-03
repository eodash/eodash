### Benchmarks

Previous run → this run. Baseline [`6fecc0ab7440aece1e7f2d20533fb2633b142372`](https://github.com/eodash/eodash/commit/6fecc0ab7440aece1e7f2d20533fb2633b142372), 2026-12-03T13:41:25.754Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=10, links=1, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 112.8 → 114.7 | 5.2 → 3.1 | 9.2 → 10.1 | 9.3 → 9.4 | 9.9 → 10.4 | 12.8 → 10.9 | ±9.57% → ±8.97% | 20 → 20 | = |
| explore item | 166.0 → 195.8 | 4.0 → 4.0 | 6.3 → 5.1 | 6.6 → 5.2 | 6.7 → 5.6 | 16.2 → 6.1 | ±20.46% → ±5.23% | 20 → 20 | = |
| layer datetime | 112.6 → 102.8 | 8.4 → 8.5 | 8.6 → 8.9 | 9.0 → 10.1 | 8.7 → 10.5 | 12.0 → 16.0 | ±5.11% → ±10.34% | 20 → 20 | = |
| links=10 | 71.2 → 63.9 | 13.3 → 13.5 | 13.6 → 16.6 | 14.1 → 15.8 | 13.9 → 17.2 | 16.7 → 17.7 | ±3.79% → ±4.78% | 20 → 20 | +21.7% |
| links=1 | 72.0 → 58.8 | 13.0 → 15.4 | 13.3 → 17.2 | 14.0 → 17.0 | 14.7 → 17.3 | 16.6 → 17.9 | ±4.06% → ±1.73% | 20 → 20 | +29.3% |
| links=100 | 60.8 → 54.9 | 15.5 → 15.5 | 16.3 → 18.6 | 16.5 → 18.3 | 17.1 → 18.9 | 18.2 → 19.7 | ±2.56% → ±3.05% | 20 → 20 | +14.2% |
| poi selection | 19.3 → 18.6 | 41.5 → 35.3 | 51.4 → 54.8 | 52.5 → 55.4 | 57.3 → 58.0 | 69.9 → 79.5 | ±6.24% → ±8.21% | 20 → 20 | = |
| vector rendering | 18.4 → 18.8 | 45.8 → 47.5 | 49.5 → 49.6 | 56.3 → 54.6 | 60.4 → 58.2 | 86.5 → 78.3 | ±9.82% → ±8.27% | 20 → 20 | = |
| select indicator | 9.7 → 12.4 | 61.7 → 48.0 | 114.3 → 81.6 | 113.5 → 89.6 | 129.9 → 113.5 | 192.9 → 146.1 | ±14.28% → ±15.60% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.7 | 421.8 → 84.1 | 439.2 → 462.9 | 442.3 → 440.7 | 446.0 → 471.0 | 487.2 → 494.5 | ±1.80% → ±9.15% | 20 → 20 | +5.4% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.2 → 305.4 | 305.2 → 305.4 | 305.2 → 305.5 | 305.5 → 305.7 | ±0.02% → ±0.02% | 20 → 20 | +0.1% |
| geotiff rendering | 2.3 → 2.2 | 415.1 → 428.8 | 435.7 → 456.8 | 437.4 → 454.3 | 447.6 → 464.3 | 468.9 → 489.3 | ±1.52% → ±1.75% | 20 → 20 | +4.9% |
| mirrored selection | 1.2 → 1.3 | 785.3 → 727.1 | 834.0 → 780.3 | 853.6 → 791.9 | 875.9 → 798.5 | 1005.6 → 900.1 | ±3.08% → ±2.83% | 20 → 20 | -6.4% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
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
| date snap | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000015.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000018.json` | 20 | 0 | 0 | mocked |
| explore item | none | | | | |
| layer datetime | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
| links=10 | `/stac/indicators/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| links=1 | `/stac/indicators/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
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
