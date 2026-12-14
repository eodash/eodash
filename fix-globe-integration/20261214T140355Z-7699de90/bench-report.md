### Benchmarks

Previous run → this run. Baseline [`512dbc0d83be9a50c7737c191aa8436b1a290b98`](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98), 2026-12-10T13:31:07.803Z.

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
| explore item | 122.3 → 270.2 | 6.2 → 3.3 | 8.2 → 3.6 | 8.7 → 3.7 | 9.6 → 3.9 | 16.6 → 4.8 | ±14.09% → ±5.17% | 20 → 20 | -55.2% |
| date snap | 93.7 → 136.2 | 6.4 → 6.0 | 11.9 → 6.8 | 11.6 → 7.7 | 13.9 → 8.7 | 19.2 → 11.6 | ±13.70% → ±10.96% | 20 → 20 | -43.5% |
| layer datetime | 91.9 → 114.5 | 8.8 → 8.4 | 11.0 → 8.6 | 13.1 → 8.8 | 12.4 → 8.6 | 50.4 → 11.4 | ±39.00% → ±4.04% | 20 → 20 | -21.5% |
| links=1 | 58.0 → 72.8 | 16.6 → 13.0 | 17.2 → 13.2 | 17.2 → 13.8 | 17.3 → 13.7 | 18.5 → 16.6 | ±1.22% → ±4.15% | 20 → 20 | -23.3% |
| links=10 | 62.6 → 72.8 | 14.0 → 13.3 | 16.9 → 13.5 | 16.1 → 13.8 | 17.4 → 13.6 | 18.0 → 15.8 | ±4.61% → ±2.83% | 20 → 20 | -20.1% |
| links=100 | 52.4 → 63.6 | 17.0 → 15.1 | 19.0 → 15.4 | 19.2 → 15.8 | 19.8 → 15.8 | 23.4 → 17.9 | ±4.30% → ±2.49% | 20 → 20 | -19.4% |
| poi selection | 14.8 → 25.6 | 47.7 → 30.3 | 67.8 → 37.7 | 69.1 → 40.6 | 75.8 → 45.2 | 87.6 → 61.2 | ±6.91% → ±10.28% | 20 → 20 | -44.5% |
| select indicator | 6.8 → 16.1 | 131.6 → 44.4 | 144.7 → 62.4 | 148.4 → 71.1 | 152.3 → 72.0 | 182.6 → 161.2 | ±4.06% → ±21.47% | 20 → 20 | -56.9% |
| vector rendering | 17.0 → 19.2 | 47.9 → 46.8 | 58.8 → 49.7 | 60.2 → 53.3 | 64.1 → 52.9 | 89.7 → 84.4 | ±7.79% → ±8.34% | 20 → 20 | -15.5% |
| geotiff rendering | 2.0 → 3.0 | 439.6 → 61.6 | 488.7 → 433.1 | 494.0 → 423.3 | 503.9 → 450.8 | 557.9 → 494.0 | ±2.76% → ±9.75% | 20 → 20 | -11.4% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.3 | 305.3 → 305.4 | 305.4 → 305.4 | 305.8 → 305.8 | ±0.04% → ±0.03% | 20 → 20 | = |
| geozarr bands | 3.8 → 2.3 | 57.1 → 416.4 | 483.5 → 432.5 | 423.9 → 433.5 | 488.5 → 436.9 | 510.1 → 479.7 | ±16.69% → ±1.61% | 20 → 20 | -10.6% |
| mirrored selection | 0.9 → 1.3 | 986.1 → 710.7 | 1036.9 → 728.2 | 1057.0 → 745.8 | 1083.8 → 747.9 | 1172.1 → 903.9 | ±2.19% → ±3.09% | 20 → 20 | -29.8% |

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
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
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
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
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
