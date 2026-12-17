### Benchmarks

Previous run → this run. Baseline [`b88eacc6593a17b1fd1d9c655c902f33b750143a`](https://github.com/eodash/eodash/commit/b88eacc6593a17b1fd1d9c655c902f33b750143a), 2026-12-17T12:35:18.723Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- vector rendering, geotiff rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 135.4 → 141.6 | 5.3 → 5.6 | 7.0 → 7.1 | 8.2 → 7.7 | 9.1 → 7.3 | 17.9 → 20.2 | ±18.83% → ±22.04% | 20 → 20 | = |
| date snap | 99.8 → 91.3 | 5.3 → 5.7 | 11.8 → 11.4 | 11.0 → 12.0 | 12.7 → 14.9 | 20.1 → 21.6 | ±15.02% → ±15.06% | 20 → 20 | = |
| layer datetime | 93.6 → 87.4 | 8.8 → 8.9 | 9.7 → 12.9 | 12.5 → 12.3 | 12.6 → 13.5 | 42.0 → 23.3 | ±32.71% → ±14.51% | 20 → 20 | = |
| links=1 | 64.9 → 58.2 | 13.3 → 15.1 | 16.7 → 17.1 | 15.6 → 17.2 | 16.9 → 17.6 | 17.9 → 18.6 | ±5.18% → ±2.30% | 20 → 20 | +2.4% |
| links=10 | 66.1 → 55.4 | 13.7 → 17.2 | 14.8 → 18.1 | 15.3 → 18.1 | 16.8 → 18.3 | 17.4 → 18.8 | ±4.54% → ±1.08% | 20 → 20 | +22.3% |
| links=100 | 54.0 → 50.1 | 16.5 → 18.0 | 18.6 → 19.6 | 18.6 → 20.1 | 19.1 → 20.7 | 20.7 → 24.6 | ±2.69% → ±4.02% | 20 → 20 | +5.1% |
| vector rendering | 16.7 → 16.7 | 49.0 → 47.5 | 58.6 → 62.5 | 60.8 → 62.1 | 65.8 → 64.2 | 77.9 → 106.3 | ±6.73% → ±10.54% | 20 → 20 | = |
| poi selection | 15.7 → 15.7 | 43.5 → 52.3 | 65.3 → 63.1 | 66.6 → 65.4 | 70.3 → 74.2 | 104.0 → 89.3 | ±10.65% → ±7.87% | 20 → 20 | = |
| select indicator | 8.7 → 7.1 | 64.0 → 68.8 | 122.3 → 146.9 | 122.2 → 146.3 | 141.3 → 157.1 | 158.7 → 175.1 | ±10.66% → ±6.95% | 20 → 20 | = |
| geozarr bands | 4.6 → 2.6 | 47.5 → 69.7 | 434.2 → 490.6 | 391.0 → 485.3 | 452.9 → 505.4 | 523.2 → 673.6 | ±17.46% → ±10.58% | 20 → 20 | +13.0% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.2 → 305.4 | 305.3 → 305.4 | 305.4 → 305.5 | 305.7 → 305.9 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.1 | 422.6 → 446.0 | 448.8 → 477.0 | 467.7 → 483.4 | 471.2 → 488.4 | 647.8 → 548.2 | ±5.58% → ±2.34% | 20 → 20 | = |
| mirrored selection | 1.1 → 0.9 | 807.0 → 993.0 | 851.4 → 1061.1 | 877.7 → 1068.7 | 917.8 → 1113.9 | 1031.7 → 1167.4 | ±3.29% → ±2.24% | 20 → 20 | +24.6% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 1–13** | **0 → 0** |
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
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 59 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 12569K | 206 |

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
