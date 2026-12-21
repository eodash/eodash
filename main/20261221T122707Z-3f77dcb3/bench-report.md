### Benchmarks

Previous run → this run. Baseline [`b88eacc6593a17b1fd1d9c655c902f33b750143a`](https://github.com/eodash/eodash/commit/b88eacc6593a17b1fd1d9c655c902f33b750143a), 2026-12-17T12:35:18.723Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- geozarr bands: dragging a band rebuilds the source
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 135.4 → 187.1 | 5.3 → 3.7 | 7.0 → 5.3 | 8.2 → 5.9 | 9.1 → 6.0 | 17.9 → 15.0 | ±18.83% → ±21.71% | 20 → 20 | -24.3% |
| date snap | 99.8 → 104.8 | 5.3 → 7.4 | 11.8 → 9.4 | 11.0 → 9.8 | 12.7 → 10.5 | 20.1 → 14.0 | ±15.02% → ±8.41% | 20 → 20 | = |
| layer datetime | 93.6 → 98.6 | 8.8 → 8.7 | 9.7 → 8.8 | 12.5 → 11.8 | 12.6 → 11.7 | 42.0 → 39.7 | ±32.71% → ±32.74% | 20 → 20 | -8.8% |
| links=1 | 64.9 → 69.3 | 13.3 → 13.2 | 16.7 → 13.5 | 15.6 → 14.6 | 16.9 → 16.4 | 17.9 → 16.9 | ±5.18% → ±4.83% | 20 → 20 | = |
| links=10 | 66.1 → 69.4 | 13.7 → 13.5 | 14.8 → 13.7 | 15.3 → 14.5 | 16.8 → 15.5 | 17.4 → 17.2 | ±4.54% → ±4.33% | 20 → 20 | -7.4% |
| links=100 | 54.0 → 54.4 | 16.5 → 15.9 | 18.6 → 18.8 | 18.6 → 18.4 | 19.1 → 19.0 | 20.7 → 19.4 | ±2.69% → ±2.71% | 20 → 20 | = |
| poi selection | 15.7 → 18.0 | 43.5 → 43.7 | 65.3 → 54.3 | 66.6 → 57.5 | 70.3 → 61.9 | 104.0 → 95.8 | ±10.65% → ±10.47% | 20 → 20 | = |
| geozarr bands | 4.6 → 4.7 | 47.5 → 45.7 | 434.2 → 440.0 | 391.0 → 382.8 | 452.9 → 446.4 | 523.2 → 453.1 | ±17.46% → ±17.20% | 20 → 20 | = |
| vector rendering | 16.7 → 18.1 | 49.0 → 46.9 | 58.6 → 52.8 | 60.8 → 57.1 | 65.8 → 58.9 | 77.9 → 95.5 | ±6.73% → ±10.50% | 20 → 20 | -10.1% |
| select indicator | 8.7 → 8.8 | 64.0 → 67.9 | 122.3 → 122.8 | 122.2 → 118.7 | 141.3 → 128.2 | 158.7 → 153.4 | ±10.66% → ±8.80% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.0 | 305.2 → 305.2 | 305.3 → 305.2 | 305.4 → 305.3 | 305.7 → 305.5 | ±0.03% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.3 | 422.6 → 417.5 | 448.8 → 434.4 | 467.7 → 439.3 | 471.2 → 446.3 | 647.8 → 487.7 | ±5.58% → ±2.07% | 20 → 20 | = |
| mirrored selection | 1.1 → 1.2 | 807.0 → 797.5 | 851.4 → 837.2 | 877.7 → 846.5 | 917.8 → 855.4 | 1031.7 → 947.3 | ±3.29% → ±2.18% | 20 → 20 | = |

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
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 51 | 0 | 200, 206 |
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
