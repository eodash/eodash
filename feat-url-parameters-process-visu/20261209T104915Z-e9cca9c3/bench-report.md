### Benchmarks

Previous run → this run. Baseline [`8d5073543024515ee9033cd805df5a594f37a067`](https://github.com/eodash/eodash/commit/8d5073543024515ee9033cd805df5a594f37a067), 2026-12-03T15:00:01.439Z.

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
| explore item | 194.7 → 124.7 | 3.9 → 5.9 | 4.9 → 8.3 | 5.6 → 8.7 | 5.5 → 10.1 | 12.9 → 17.2 | ±19.16% → ±15.63% | 20 → 20 | +68.4% |
| date snap | 151.6 → 86.7 | 3.8 → 6.5 | 6.8 → 12.9 | 6.7 → 12.4 | 7.0 → 14.4 | 7.7 → 17.3 | ±5.48% → ±12.45% | 20 → 20 | +89.7% |
| layer datetime | 105.1 → 84.6 | 8.4 → 8.9 | 8.8 → 11.9 | 10.2 → 12.2 | 10.1 → 14.0 | 23.4 → 15.9 | ±17.89% → ±8.78% | 20 → 20 | +36.0% |
| links=1 | 69.3 → 56.9 | 13.0 → 15.8 | 13.6 → 17.5 | 14.6 → 17.6 | 15.8 → 17.9 | 18.0 → 19.7 | ±5.40% → ±2.35% | 20 → 20 | +27.8% |
| links=10 | 70.2 → 56.6 | 13.2 → 16.0 | 13.5 → 17.6 | 14.4 → 17.7 | 16.2 → 18.4 | 17.0 → 19.1 | ±4.99% → ±2.15% | 20 → 20 | +30.4% |
| links=100 | 59.3 → 48.9 | 15.0 → 17.4 | 17.0 → 19.9 | 17.0 → 21.0 | 18.2 → 21.6 | 20.2 → 32.8 | ±4.25% → ±8.77% | 20 → 20 | +17.4% |
| poi selection | 21.6 → 14.2 | 33.0 → 47.1 | 47.2 → 71.0 | 48.0 → 73.1 | 51.2 → 85.2 | 72.2 → 97.7 | ±9.69% → ±8.63% | 20 → 20 | +50.5% |
| vector rendering | 17.3 → 15.6 | 48.1 → 50.0 | 60.4 → 64.8 | 59.3 → 66.1 | 63.4 → 66.7 | 80.0 → 100.0 | ±7.67% → ±9.17% | 20 → 20 | = |
| geozarr bands | 2.8 → 2.5 | 64.4 → 84.0 | 454.3 → 494.5 | 447.8 → 474.6 | 473.2 → 502.3 | 536.8 → 516.3 | ±9.87% → ±9.14% | 20 → 20 | = |
| select indicator | 9.8 → 6.5 | 47.9 → 131.0 | 117.3 → 147.9 | 114.1 → 160.7 | 132.8 → 158.9 | 175.9 → 333.4 | ±13.52% → ±14.83% | 20 → 20 | +26.0% |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.1 | 305.4 → 305.4 | 305.4 → 305.6 | 305.5 → 305.5 | 305.9 → 307.7 | ±0.03% → ±0.09% | 20 → 20 | = |
| geotiff rendering | 2.1 → 2.0 | 470.8 → 465.4 | 486.5 → 505.7 | 485.7 → 503.5 | 491.9 → 510.6 | 510.8 → 592.8 | ±1.12% → ±2.79% | 20 → 20 | +3.9% |
| mirrored selection | 1.2 → 0.9 | 791.3 → 1000.8 | 844.6 → 1063.7 | 864.2 → 1080.8 | 909.0 → 1108.3 | 1012.4 → 1330.7 | ±3.79% → ±3.55% | 20 → 20 | +25.9% |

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
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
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
