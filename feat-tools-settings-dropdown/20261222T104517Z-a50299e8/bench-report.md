### Benchmarks

Previous run → this run. Baseline [`947695ad98cbef8af92de9a33d76bd13944f3f41`](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41), 2026-12-22T10:32:20.957Z.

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
| date snap | 150.8 → 162.2 | 3.0 → 2.9 | 6.4 → 6.5 | 7.1 → 6.4 | 8.3 → 6.7 | 10.6 → 7.3 | ±12.15% → ±6.41% | 20 → 20 | = |
| explore item | 200.5 → 231.6 | 4.1 → 3.4 | 4.9 → 4.1 | 5.1 → 4.6 | 5.5 → 4.9 | 7.1 → 9.6 | ±7.91% → ±15.63% | 20 → 20 | -15.5% |
| layer datetime | 113.3 → 102.7 | 8.5 → 8.6 | 8.7 → 8.9 | 8.9 → 11.4 | 8.7 → 10.5 | 10.4 → 41.2 | ±2.81% → ±35.72% | 20 → 20 | +2.3% |
| links=1 | 67.6 → 70.0 | 13.2 → 13.1 | 15.2 → 13.4 | 14.9 → 14.5 | 16.3 → 16.0 | 17.0 → 17.5 | ±4.74% → ±5.24% | 20 → 20 | -11.9% |
| links=10 | 68.5 → 68.9 | 13.3 → 13.3 | 13.8 → 13.7 | 14.7 → 14.7 | 16.5 → 16.2 | 17.3 → 17.1 | ±5.00% → ±4.81% | 20 → 20 | = |
| links=100 | 57.9 → 57.9 | 15.2 → 15.3 | 18.0 → 17.6 | 17.4 → 17.4 | 18.6 → 18.6 | 19.4 → 19.7 | ±4.06% → ±4.06% | 20 → 20 | = |
| poi selection | 21.9 → 22.2 | 34.2 → 32.4 | 46.4 → 45.4 | 48.1 → 46.3 | 57.1 → 49.7 | 75.7 → 64.4 | ±11.47% → ±8.14% | 20 → 20 | = |
| vector rendering | 18.5 → 18.8 | 47.8 → 46.2 | 49.3 → 49.0 | 55.9 → 54.4 | 60.8 → 58.0 | 82.9 → 80.4 | ±9.38% → ±8.14% | 20 → 20 | = |
| geozarr bands | 3.1 → 3.8 | 51.1 → 52.4 | 447.6 → 454.7 | 432.5 → 420.1 | 458.4 → 462.1 | 501.1 → 507.2 | ±9.92% → ±14.12% | 20 → 20 | = |
| select indicator | 15.7 → 12.2 | 45.9 → 55.1 | 63.9 → 97.8 | 72.2 → 90.7 | 72.7 → 112.1 | 161.5 → 136.9 | ±20.51% → ±14.86% | 20 → 20 | +53.2% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.3 | 305.3 → 305.4 | 305.4 → 305.5 | 305.4 → 305.5 | 305.8 → 305.8 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 408.7 → 404.6 | 441.9 → 436.2 | 441.4 → 440.4 | 454.4 → 459.0 | 483.7 → 474.1 | ±2.22% → ±2.19% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 717.1 → 724.3 | 757.0 → 762.4 | 765.5 → 783.3 | 780.9 → 796.7 | 844.0 → 935.7 | ±2.14% → ±3.51% | 20 → 20 | = |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0–1 → 0 | 0–0K → 0 |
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
