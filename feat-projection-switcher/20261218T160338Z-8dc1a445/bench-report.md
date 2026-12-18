### Benchmarks

Previous run → this run. Baseline [`b88eacc6593a17b1fd1d9c655c902f33b750143a`](https://github.com/eodash/eodash/commit/b88eacc6593a17b1fd1d9c655c902f33b750143a), 2026-12-17T12:35:18.723Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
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
| date snap | 99.8 → 123.2 | 5.3 → 4.3 | 11.8 → 8.3 | 11.0 → 8.5 | 12.7 → 9.4 | 20.1 → 11.9 | ±15.02% → ±9.60% | 20 → 20 | = |
| explore item | 135.4 → 149.8 | 5.3 → 5.1 | 7.0 → 6.3 | 8.2 → 7.2 | 9.1 → 7.5 | 17.9 → 16.8 | ±18.83% → ±18.75% | 20 → 20 | = |
| layer datetime | 93.6 → 104.4 | 8.8 → 8.6 | 9.7 → 8.8 | 12.5 → 11.2 | 12.6 → 9.3 | 42.0 → 40.1 | ±32.71% → ±35.01% | 20 → 20 | -8.8% |
| links=1 | 64.9 → 65.1 | 13.3 → 13.3 | 16.7 → 16.5 | 15.6 → 15.5 | 16.9 → 16.9 | 17.9 → 17.6 | ±5.18% → ±5.01% | 20 → 20 | = |
| links=10 | 66.1 → 67.4 | 13.7 → 13.4 | 14.8 → 13.8 | 15.3 → 15.0 | 16.8 → 16.7 | 17.4 → 17.3 | ±4.54% → ±5.00% | 20 → 20 | -7.1% |
| links=100 | 54.0 → 56.8 | 16.5 → 15.6 | 18.6 → 18.1 | 18.6 → 17.7 | 19.1 → 18.6 | 20.7 → 19.3 | ±2.69% → ±3.19% | 20 → 20 | = |
| poi selection | 15.7 → 17.4 | 43.5 → 41.2 | 65.3 → 57.3 | 66.6 → 59.0 | 70.3 → 61.2 | 104.0 → 93.9 | ±10.65% → ±8.92% | 20 → 20 | = |
| vector rendering | 16.7 → 17.5 | 49.0 → 47.5 | 58.6 → 55.8 | 60.8 → 58.8 | 65.8 → 62.4 | 77.9 → 87.2 | ±6.73% → ±8.93% | 20 → 20 | = |
| geozarr bands | 4.6 → 2.8 | 47.5 → 76.3 | 434.2 → 447.8 | 391.0 → 427.9 | 452.9 → 456.6 | 523.2 → 489.8 | ±17.46% → ±9.30% | 20 → 20 | = |
| select indicator | 8.7 → 8.0 | 64.0 → 97.9 | 122.3 → 123.8 | 122.2 → 127.5 | 141.3 → 129.9 | 158.7 → 168.9 | ±10.66% → ±6.10% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.0 | 305.2 → 305.2 | 305.3 → 305.2 | 305.4 → 305.2 | 305.7 → 305.6 | ±0.03% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.2 | 422.6 → 421.4 | 448.8 → 447.6 | 467.7 → 456.7 | 471.2 → 461.6 | 647.8 → 561.0 | ±5.58% → ±3.65% | 20 → 20 | = |
| mirrored selection | 1.1 → 1.2 | 807.0 → 799.0 | 851.4 → 841.9 | 877.7 → 861.6 | 917.8 → 882.4 | 1031.7 → 1006.1 | ±3.29% → ±2.96% | 20 → 20 | = |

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
| **geozarr bands** | **0 → 0** | **1–10 → 1–12** | **0 → 0** |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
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
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 58 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 58 | 0 | 200, 206 |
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
