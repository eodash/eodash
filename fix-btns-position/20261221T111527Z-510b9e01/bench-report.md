### Benchmarks

Previous run → this run. Baseline [`b88eacc6593a17b1fd1d9c655c902f33b750143a`](https://github.com/eodash/eodash/commit/b88eacc6593a17b1fd1d9c655c902f33b750143a), 2026-12-17T12:35:18.723Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=10, links=1, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 99.8 → 90.3 | 5.3 → 5.8 | 11.8 → 12.4 | 11.0 → 12.0 | 12.7 → 12.7 | 20.1 → 23.4 | ±15.02% → ±15.08% | 20 → 20 | = |
| explore item | 135.4 → 148.6 | 5.3 → 5.8 | 7.0 → 6.3 | 8.2 → 7.0 | 9.1 → 7.3 | 17.9 → 10.6 | ±18.83% → ±10.41% | 20 → 20 | = |
| layer datetime | 93.6 → 87.7 | 8.8 → 8.8 | 9.7 → 12.1 | 12.5 → 14.2 | 12.6 → 12.9 | 42.0 → 57.3 | ±32.71% → ±41.75% | 20 → 20 | = |
| links=10 | 66.1 → 57.9 | 13.7 → 14.6 | 14.8 → 17.6 | 15.3 → 17.3 | 16.8 → 17.8 | 17.4 → 18.8 | ±4.54% → ±2.47% | 20 → 20 | +18.9% |
| links=1 | 64.9 → 58.0 | 13.3 → 15.8 | 16.7 → 17.3 | 15.6 → 17.3 | 16.9 → 17.5 | 17.9 → 18.5 | ±5.18% → ±1.49% | 20 → 20 | +3.3% |
| links=100 | 54.0 → 50.4 | 16.5 → 18.3 | 18.6 → 19.4 | 18.6 → 19.9 | 19.1 → 20.8 | 20.7 → 23.0 | ±2.69% → ±3.34% | 20 → 20 | = |
| poi selection | 15.7 → 15.5 | 43.5 → 48.1 | 65.3 → 63.5 | 66.6 → 66.0 | 70.3 → 73.5 | 104.0 → 89.2 | ±10.65% → ±7.26% | 20 → 20 | = |
| vector rendering | 16.7 → 15.3 | 49.0 → 49.6 | 58.6 → 64.0 | 60.8 → 67.6 | 65.8 → 67.6 | 77.9 → 117.7 | ±6.73% → ±10.55% | 20 → 20 | = |
| geozarr bands | 4.6 → 3.5 | 47.5 → 66.9 | 434.2 → 529.1 | 391.0 → 465.8 | 452.9 → 536.5 | 523.2 → 572.3 | ±17.46% → ±16.80% | 20 → 20 | +21.8% |
| select indicator | 8.7 → 7.3 | 64.0 → 74.1 | 122.3 → 142.4 | 122.2 → 141.9 | 141.3 → 153.6 | 158.7 → 180.8 | ±10.66% → ±7.80% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.2 → 305.3 | 305.3 → 305.4 | 305.4 → 305.4 | 305.7 → 306.0 | ±0.03% → ±0.04% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.0 | 422.6 → 465.8 | 448.8 → 506.4 | 467.7 → 503.6 | 471.2 → 519.1 | 647.8 → 531.1 | ±5.58% → ±1.91% | 20 → 20 | +12.8% |
| mirrored selection | 1.1 → 0.9 | 807.0 → 994.3 | 851.4 → 1036.1 | 877.7 → 1061.2 | 917.8 → 1069.7 | 1031.7 → 1258.1 | ±3.29% → ±3.24% | 20 → 20 | +21.7% |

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
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 51 | 0 | 200, 206 |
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
