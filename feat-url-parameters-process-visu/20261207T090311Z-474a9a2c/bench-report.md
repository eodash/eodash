### Benchmarks

Previous run → this run. Baseline [`8d5073543024515ee9033cd805df5a594f37a067`](https://github.com/eodash/eodash/commit/8d5073543024515ee9033cd805df5a594f37a067), 2026-12-03T15:00:01.439Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- vector rendering, geotiff rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 151.6 → 100.4 | 3.8 → 4.8 | 6.8 → 10.8 | 6.7 → 11.4 | 7.0 → 12.7 | 7.7 → 25.4 | ±5.48% → ±19.98% | 20 → 20 | +58.8% |
| explore item | 194.7 → 130.9 | 3.9 → 6.1 | 4.9 → 7.6 | 5.6 → 8.0 | 5.5 → 8.1 | 12.9 → 13.0 | ±19.16% → ±11.08% | 20 → 20 | +56.1% |
| layer datetime | 105.1 → 95.6 | 8.4 → 8.8 | 8.8 → 10.3 | 10.2 → 10.7 | 10.1 → 12.4 | 23.4 → 13.3 | ±17.89% → ±7.72% | 20 → 20 | = |
| links=1 | 69.3 → 67.1 | 13.0 → 13.4 | 13.6 → 14.1 | 14.6 → 15.1 | 15.8 → 16.5 | 18.0 → 19.5 | ±5.40% → ±5.69% | 20 → 20 | = |
| links=10 | 70.2 → 61.4 | 13.2 → 13.8 | 13.5 → 16.8 | 14.4 → 16.4 | 16.2 → 17.6 | 17.0 → 18.3 | ±4.99% → ±4.07% | 20 → 20 | +24.1% |
| links=100 | 59.3 → 51.4 | 15.0 → 17.2 | 17.0 → 19.5 | 17.0 → 19.7 | 18.2 → 20.4 | 20.2 → 25.9 | ±4.25% → ±5.24% | 20 → 20 | +14.7% |
| vector rendering | 17.3 → 17.0 | 48.1 → 47.7 | 60.4 → 58.6 | 59.3 → 60.0 | 63.4 → 63.4 | 80.0 → 82.2 | ±7.67% → ±6.74% | 20 → 20 | = |
| poi selection | 21.6 → 16.0 | 33.0 → 49.8 | 47.2 → 61.9 | 48.0 → 63.7 | 51.2 → 66.8 | 72.2 → 85.0 | ±9.69% → ±6.82% | 20 → 20 | +31.1% |
| geozarr bands | 2.8 → 2.6 | 64.4 → 79.3 | 454.3 → 478.0 | 447.8 → 465.5 | 473.2 → 490.3 | 536.8 → 546.2 | ±9.87% → ±9.45% | 20 → 20 | = |
| select indicator | 9.8 → 7.2 | 47.9 → 116.9 | 117.3 → 142.5 | 114.1 → 140.0 | 132.8 → 147.1 | 175.9 → 155.4 | ±13.52% → ±3.58% | 20 → 20 | +21.5% |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.0 | 305.4 → 305.3 | 305.4 → 305.3 | 305.5 → 305.3 | 305.9 → 305.9 | ±0.03% → ±0.04% | 20 → 20 | -0.0% |
| geotiff rendering | 2.1 → 2.0 | 470.8 → 463.2 | 486.5 → 495.4 | 485.7 → 495.5 | 491.9 → 508.7 | 510.8 → 533.7 | ±1.12% → ±1.94% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.0 | 791.3 → 967.2 | 844.6 → 1036.1 | 864.2 → 1047.2 | 909.0 → 1075.7 | 1012.4 → 1184.9 | ±3.79% → ±2.61% | 20 → 20 | +22.7% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 1–11** | **0 → 0** |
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
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 58 | 0 | 206, 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 57 | 0 | 200, 206 |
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
