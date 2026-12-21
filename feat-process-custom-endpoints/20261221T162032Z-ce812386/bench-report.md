### Benchmarks

Previous run → this run. Baseline [`3f77dcb3bd60cd21e5b74f7a47e5ded972460819`](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819), 2026-12-21T12:27:06.866Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 187.1 → 262.5 | 3.7 → 3.2 | 5.3 → 3.9 | 5.9 → 3.9 | 6.0 → 4.1 | 15.0 → 4.9 | ±21.71% → ±5.91% | 20 → 20 | -26.4% |
| date snap | 104.8 → 135.9 | 7.4 → 6.1 | 9.4 → 6.9 | 9.8 → 7.6 | 10.5 → 9.1 | 14.0 → 10.1 | ±8.41% → ±9.15% | 20 → 20 | -27.1% |
| layer datetime | 98.6 → 106.5 | 8.7 → 8.5 | 8.8 → 8.7 | 11.8 → 10.7 | 11.7 → 8.9 | 39.7 → 35.2 | ±32.74% → ±31.21% | 20 → 20 | = |
| links=1 | 69.3 → 71.4 | 13.2 → 13.1 | 13.5 → 13.4 | 14.6 → 14.1 | 16.4 → 14.0 | 16.9 → 17.7 | ±4.83% → ±5.08% | 20 → 20 | = |
| links=10 | 69.4 → 69.4 | 13.5 → 13.3 | 13.7 → 13.6 | 14.5 → 14.6 | 15.5 → 16.7 | 17.2 → 17.3 | ±4.33% → ±5.39% | 20 → 20 | -1.1% |
| links=100 | 54.4 → 60.3 | 15.9 → 15.3 | 18.8 → 16.1 | 18.4 → 16.7 | 19.0 → 18.1 | 19.4 → 18.9 | ±2.71% → ±3.85% | 20 → 20 | -14.4% |
| poi selection | 18.0 → 23.9 | 43.7 → 31.8 | 54.3 → 43.4 | 57.5 → 42.9 | 61.9 → 46.6 | 95.8 → 59.0 | ±10.47% → ±7.81% | 20 → 20 | -20.1% |
| vector rendering | 18.1 → 19.4 | 46.9 → 46.7 | 52.8 → 48.9 | 57.1 → 52.5 | 58.9 → 52.1 | 95.5 → 83.5 | ±10.50% → ±8.29% | 20 → 20 | = |
| select indicator | 8.8 → 14.5 | 67.9 → 50.1 | 122.8 → 68.1 | 118.7 → 74.1 | 128.2 → 87.6 | 153.4 → 113.0 | ±8.80% → ±13.22% | 20 → 20 | -44.6% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.2 | 305.2 → 305.4 | 305.2 → 305.4 | 305.3 → 305.5 | 305.5 → 305.7 | ±0.02% → ±0.02% | 20 → 20 | +0.1% |
| geotiff rendering | 2.3 → 2.3 | 417.5 → 406.4 | 434.4 → 437.4 | 439.3 → 436.2 | 446.3 → 451.6 | 487.7 → 482.0 | ±2.07% → ±2.41% | 20 → 20 | = |
| geozarr bands | 4.7 → 2.3 | 45.7 → 421.9 | 440.0 → 435.3 | 382.8 → 441.1 | 446.4 → 447.8 | 453.1 → 482.5 | ±17.20% → ±1.78% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.4 | 797.5 → 687.8 | 837.2 → 729.3 | 846.5 → 741.1 | 855.4 → 759.0 | 947.3 → 817.3 | ±2.18% → ±2.17% | 20 → 20 | -12.9% |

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
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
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
