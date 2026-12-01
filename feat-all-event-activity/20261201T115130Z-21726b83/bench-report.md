### Benchmarks

Previous run → this run. Baseline [`cb9559651b00e8ca43053a9c65d90d5ca844c935`](https://github.com/eodash/eodash/commit/cb9559651b00e8ca43053a9c65d90d5ca844c935), 2026-11-25T09:41:59.719Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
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
| explore item | 209.7 → 185.7 | 3.9 → 3.3 | 4.6 → 5.8 | 5.0 → 5.9 | 5.5 → 6.3 | 7.9 → 13.1 | ±11.45% → ±18.22% | 20 → 20 | = |
| date snap | 103.4 → 152.4 | 7.2 → 3.9 | 10.1 → 6.5 | 9.8 → 6.8 | 10.4 → 6.7 | 10.8 → 10.1 | ±4.88% → ±8.78% | 20 → 20 | -35.6% |
| layer datetime | 102.0 → 109.2 | 8.6 → 8.4 | 8.9 → 8.6 | 11.3 → 10.3 | 10.2 → 8.7 | 38.5 → 32.9 | ±32.74% → ±29.76% | 20 → 20 | -2.8% |
| links=1 | 58.5 → 74.4 | 15.8 → 13.0 | 17.1 → 13.1 | 17.1 → 13.5 | 17.5 → 13.4 | 18.1 → 15.7 | ±1.57% → ±2.99% | 20 → 20 | -23.6% |
| links=10 | 63.4 → 73.3 | 13.6 → 13.3 | 16.5 → 13.5 | 16.0 → 13.7 | 17.3 → 13.5 | 20.8 → 16.5 | ±5.97% → ±2.84% | 20 → 20 | -18.7% |
| links=100 | 53.1 → 61.7 | 17.7 → 15.1 | 18.8 → 16.1 | 18.8 → 16.3 | 19.0 → 16.8 | 20.0 → 18.3 | ±1.42% → ±3.07% | 20 → 20 | -14.6% |
| poi selection | 29.3 → 27.2 | 24.7 → 24.2 | 32.8 → 42.1 | 36.0 → 39.4 | 40.2 → 44.4 | 56.8 → 55.9 | ±12.12% → ±11.89% | 20 → 20 | = |
| select indicator | 17.9 → 20.1 | 29.8 → 34.6 | 61.0 → 50.8 | 64.2 → 51.9 | 80.0 → 54.8 | 131.1 → 77.7 | ±18.73% → ±10.44% | 20 → 20 | = |
| vector rendering | 19.4 → 19.5 | 47.3 → 48.4 | 48.9 → 49.1 | 52.1 → 51.8 | 53.3 → 52.6 | 63.0 → 69.3 | ±5.23% → ±5.13% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 304.6 | 305.4 → 304.8 | 305.4 → 305.0 | 305.5 → 304.8 | 306.4 → 308.4 | ±0.05% → ±0.15% | 20 → 20 | -0.2% |
| geozarr bands | 3.0 → 2.4 | 57.8 → 400.6 | 457.2 → 416.4 | 436.0 → 417.9 | 462.4 → 422.5 | 478.0 → 447.2 | ±9.64% → ±1.27% | 20 → 20 | -8.9% |
| geotiff rendering | 2.2 → 2.3 | 422.6 → 401.0 | 450.3 → 427.5 | 452.7 → 430.3 | 458.7 → 440.4 | 493.8 → 450.8 | ±1.71% → ±1.32% | 20 → 20 | -5.1% |
| mirrored selection | 1.3 → 1.4 | 728.4 → 676.6 | 773.7 → 715.7 | 784.0 → 720.0 | 795.8 → 722.1 | 904.2 → 830.8 | ±2.96% → ±2.44% | 20 → 20 | -7.5% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **poi selection** | **2 → 3** | **1 → 1** | **0 → 0** |
| **select indicator** | **7 → 8** | **1 → 1** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| **mirrored selection** | **2 → 3** | **6 → 6** | **338K–644K → 338K–644K** |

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
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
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
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 10429K | 206 |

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
