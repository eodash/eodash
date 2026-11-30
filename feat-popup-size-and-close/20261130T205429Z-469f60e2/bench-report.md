### Benchmarks

Previous run → this run. Baseline [`cb9559651b00e8ca43053a9c65d90d5ca844c935`](https://github.com/eodash/eodash/commit/cb9559651b00e8ca43053a9c65d90d5ca844c935), 2026-11-25T09:41:59.719Z.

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
| explore item | 209.7 → 126.8 | 3.9 → 6.1 | 4.6 → 7.7 | 5.0 → 8.6 | 5.5 → 8.5 | 7.9 → 18.6 | ±11.45% → ±17.81% | 20 → 20 | +67.4% |
| date snap | 103.4 → 90.1 | 7.2 → 8.1 | 10.1 → 11.6 | 9.8 → 11.7 | 10.4 → 13.7 | 10.8 → 16.8 | ±4.88% → ±11.23% | 20 → 20 | +14.9% |
| layer datetime | 102.0 → 104.1 | 8.6 → 8.6 | 8.9 → 8.8 | 11.3 → 9.8 | 10.2 → 10.8 | 38.5 → 12.6 | ±32.74% → ±7.72% | 20 → 20 | = |
| links=1 | 58.5 → 62.2 | 15.8 → 13.5 | 17.1 → 16.9 | 17.1 → 16.2 | 17.5 → 17.2 | 18.1 → 17.5 | ±1.57% → ±4.09% | 20 → 20 | = |
| links=10 | 63.4 → 59.7 | 13.6 → 14.1 | 16.5 → 17.4 | 16.0 → 16.9 | 17.3 → 17.8 | 20.8 → 19.9 | ±5.97% → ±4.58% | 20 → 20 | = |
| links=100 | 53.1 → 51.7 | 17.7 → 17.0 | 18.8 → 18.9 | 18.8 → 19.5 | 19.0 → 19.9 | 20.0 → 25.0 | ±1.42% → ±4.49% | 20 → 20 | = |
| poi selection | 29.3 → 18.3 | 24.7 → 36.0 | 32.8 → 60.4 | 36.0 → 58.2 | 40.2 → 71.4 | 56.8 → 81.8 | ±12.12% → ±11.85% | 20 → 20 | +83.7% |
| vector rendering | 19.4 → 16.6 | 47.3 → 48.2 | 48.9 → 60.8 | 52.1 → 62.0 | 53.3 → 63.3 | 63.0 → 96.9 | ±5.23% → ±9.55% | 20 → 20 | = |
| select indicator | 17.9 → 12.4 | 29.8 → 52.5 | 61.0 → 85.3 | 64.2 → 86.2 | 80.0 → 92.2 | 131.1 → 136.4 | ±18.73% → ±12.47% | 20 → 20 | +39.8% |
| geozarr bands | 3.0 → 2.6 | 57.8 → 82.2 | 457.2 → 476.1 | 436.0 → 466.5 | 462.4 → 484.4 | 478.0 → 625.4 | ±9.64% → ±9.95% | 20 → 20 | +4.1% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.0 | 305.4 → 305.3 | 305.4 → 305.3 | 305.5 → 305.4 | 306.4 → 306.0 | ±0.05% → ±0.04% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.0 | 422.6 → 475.0 | 450.3 → 496.1 | 452.7 → 502.6 | 458.7 → 514.0 | 493.8 → 559.8 | ±1.71% → ±2.02% | 20 → 20 | +10.2% |
| mirrored selection | 1.3 → 1.0 | 728.4 → 986.9 | 773.7 → 1020.4 | 784.0 → 1032.7 | 795.8 → 1052.1 | 904.2 → 1150.2 | ±2.96% → ±1.98% | 20 → 20 | +31.9% |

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
| **geozarr bands** | **0 → 0** | **1–10 → 1–11** | **0 → 0** |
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
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 58 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 57 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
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
