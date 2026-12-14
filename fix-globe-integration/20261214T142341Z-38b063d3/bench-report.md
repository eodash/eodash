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
| explore item | 122.3 → 192.1 | 6.2 → 3.5 | 8.2 → 5.2 | 8.7 → 5.4 | 9.6 → 5.8 | 16.6 → 9.5 | ±14.09% → ±11.55% | 20 → 20 | -36.2% |
| date snap | 93.7 → 123.5 | 6.4 → 4.3 | 11.9 → 8.1 | 11.6 → 8.6 | 13.9 → 9.4 | 19.2 → 12.9 | ±13.70% → ±10.91% | 20 → 20 | = |
| layer datetime | 91.9 → 114.2 | 8.8 → 8.3 | 11.0 → 8.6 | 13.1 → 8.8 | 12.4 → 8.9 | 50.4 → 11.1 | ±39.00% → ±3.72% | 20 → 20 | -21.5% |
| links=1 | 58.0 → 74.2 | 16.6 → 12.8 | 17.2 → 13.0 | 17.2 → 13.5 | 17.3 → 13.9 | 18.5 → 15.6 | ±1.22% → ±3.08% | 20 → 20 | -24.4% |
| links=10 | 62.6 → 73.0 | 14.0 → 13.1 | 16.9 → 13.3 | 16.1 → 13.8 | 17.4 → 13.7 | 18.0 → 17.0 | ±4.61% → ±3.74% | 20 → 20 | -21.3% |
| links=100 | 52.4 → 65.9 | 17.0 → 14.5 | 19.0 → 14.9 | 19.2 → 15.2 | 19.8 → 15.4 | 23.4 → 16.6 | ±4.30% → ±2.04% | 20 → 20 | -21.8% |
| poi selection | 14.8 → 22.8 | 47.7 → 36.6 | 67.8 → 46.6 | 69.1 → 44.7 | 75.8 → 48.0 | 87.6 → 57.5 | ±6.91% → ±6.26% | 20 → 20 | -31.3% |
| select indicator | 6.8 → 12.5 | 131.6 → 45.2 | 144.7 → 89.4 | 148.4 → 93.2 | 152.3 → 110.3 | 182.6 → 219.2 | ±4.06% → ±21.72% | 20 → 20 | -38.2% |
| vector rendering | 17.0 → 19.4 | 47.9 → 47.6 | 58.8 → 49.3 | 60.2 → 52.1 | 64.1 → 55.4 | 89.7 → 63.1 | ±7.79% → ±4.57% | 20 → 20 | -16.2% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.2 | 305.3 → 305.2 | 305.4 → 305.3 | 305.8 → 305.6 | ±0.04% → ±0.02% | 20 → 20 | = |
| geozarr bands | 3.8 → 2.5 | 57.1 → 381.0 | 483.5 → 397.5 | 423.9 → 397.0 | 488.5 → 402.3 | 510.1 → 411.5 | ±16.69% → ±0.99% | 20 → 20 | -17.8% |
| geotiff rendering | 2.0 → 2.4 | 439.6 → 388.7 | 488.7 → 410.5 | 494.0 → 415.8 | 503.9 → 423.2 | 557.9 → 459.0 | ±2.76% → ±2.05% | 20 → 20 | -16.0% |
| mirrored selection | 0.9 → 1.5 | 986.1 → 618.8 | 1036.9 → 641.6 | 1057.0 → 656.6 | 1083.8 → 684.2 | 1172.1 → 711.3 | ±2.19% → ±2.21% | 20 → 20 | -38.1% |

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
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |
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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 12264K | 206 |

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
