### Benchmarks

Previous run → this run. Baseline [`512dbc0d83be9a50c7737c191aa8436b1a290b98`](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98), 2026-12-10T13:31:07.803Z.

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
| explore item | 122.3 → 175.3 | 6.2 → 3.8 | 8.2 → 5.4 | 8.7 → 6.2 | 9.6 → 7.0 | 16.6 → 14.8 | ±14.09% → ±19.77% | 20 → 20 | -33.1% |
| date snap | 93.7 → 112.4 | 6.4 → 7.3 | 11.9 → 8.0 | 11.6 → 9.4 | 13.9 → 10.2 | 19.2 → 16.9 | ±13.70% → ±13.52% | 20 → 20 | = |
| layer datetime | 91.9 → 96.5 | 8.8 → 8.7 | 11.0 → 9.3 | 13.1 → 11.2 | 12.4 → 12.8 | 50.4 → 24.8 | ±39.00% → ±17.73% | 20 → 20 | = |
| links=1 | 58.0 → 68.2 | 16.6 → 13.1 | 17.2 → 14.5 | 17.2 → 14.8 | 17.3 → 16.2 | 18.5 → 16.7 | ±1.22% → ±4.51% | 20 → 20 | -15.4% |
| links=10 | 62.6 → 69.1 | 14.0 → 13.5 | 16.9 → 13.9 | 16.1 → 14.6 | 17.4 → 15.7 | 18.0 → 17.0 | ±4.61% → ±4.14% | 20 → 20 | -18.0% |
| links=100 | 52.4 → 57.8 | 17.0 → 16.0 | 19.0 → 17.1 | 19.2 → 17.4 | 19.8 → 18.5 | 23.4 → 19.4 | ±4.30% → ±3.32% | 20 → 20 | -10.0% |
| poi selection | 14.8 → 16.7 | 47.7 → 45.9 | 67.8 → 61.4 | 69.1 → 60.8 | 75.8 → 63.9 | 87.6 → 77.2 | ±6.91% → ±5.35% | 20 → 20 | = |
| vector rendering | 17.0 → 17.6 | 47.9 → 47.0 | 58.8 → 56.5 | 60.2 → 58.4 | 64.1 → 59.5 | 89.7 → 92.4 | ±7.79% → ±8.89% | 20 → 20 | = |
| geozarr bands | 3.8 → 3.7 | 57.1 → 47.9 | 483.5 → 440.8 | 423.9 → 416.4 | 488.5 → 458.3 | 510.1 → 585.1 | ±16.69% → ±14.27% | 20 → 20 | -8.8% |
| select indicator | 6.8 → 8.4 | 131.6 → 68.7 | 144.7 → 124.8 | 148.4 → 126.7 | 152.3 → 140.1 | 182.6 → 197.3 | ±4.06% → ±11.21% | 20 → 20 | -13.8% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.2 | 305.3 → 305.2 | 305.4 → 305.3 | 305.8 → 305.7 | ±0.04% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.0 → 2.2 | 439.6 → 429.4 | 488.7 → 450.6 | 494.0 → 456.9 | 503.9 → 462.3 | 557.9 → 525.4 | ±2.76% → ±2.54% | 20 → 20 | -7.8% |
| mirrored selection | 0.9 → 1.2 | 986.1 → 804.6 | 1036.9 → 835.9 | 1057.0 → 870.8 | 1083.8 → 893.7 | 1172.1 → 1035.0 | ±2.19% → ±3.48% | 20 → 20 | -19.4% |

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
