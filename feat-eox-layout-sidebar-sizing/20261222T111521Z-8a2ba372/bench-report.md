### Benchmarks

Previous run → this run. Baseline [`947695ad98cbef8af92de9a33d76bd13944f3f41`](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41), 2026-12-22T10:32:20.957Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 200.5 → 220.3 | 4.1 → 3.8 | 4.9 → 4.5 | 5.1 → 4.7 | 5.5 → 4.8 | 7.1 → 9.3 | ±7.91% → ±13.28% | 20 → 20 | = |
| date snap | 150.8 → 120.9 | 3.0 → 6.1 | 6.4 → 8.4 | 7.1 → 8.7 | 8.3 → 10.1 | 10.6 → 12.5 | ±12.15% → ±11.04% | 20 → 20 | = |
| layer datetime | 113.3 → 112.3 | 8.5 → 8.5 | 8.7 → 8.6 | 8.9 → 9.3 | 8.7 → 8.7 | 10.4 → 18.8 | ±2.81% → ±13.98% | 20 → 20 | = |
| links=1 | 67.6 → 70.5 | 13.2 → 12.9 | 15.2 → 13.2 | 14.9 → 14.4 | 16.3 → 16.3 | 17.0 → 17.3 | ±4.74% → ±5.30% | 20 → 20 | -12.9% |
| links=10 | 68.5 → 70.1 | 13.3 → 13.3 | 13.8 → 13.6 | 14.7 → 14.4 | 16.5 → 15.5 | 17.3 → 16.7 | ±5.00% → ±4.09% | 20 → 20 | = |
| links=100 | 57.9 → 58.2 | 15.2 → 15.2 | 18.0 → 18.1 | 17.4 → 17.3 | 18.6 → 18.5 | 19.4 → 19.4 | ±4.06% → ±4.19% | 20 → 20 | = |
| poi selection | 21.9 → 23.0 | 34.2 → 31.9 | 46.4 → 44.2 | 48.1 → 45.4 | 57.1 → 53.9 | 75.7 → 58.5 | ±11.47% → ±9.41% | 20 → 20 | = |
| select indicator | 15.7 → 14.8 | 45.9 → 45.5 | 63.9 → 62.7 | 72.2 → 75.9 | 72.7 → 103.3 | 161.5 → 129.4 | ±20.51% → ±17.29% | 20 → 20 | = |
| vector rendering | 18.5 → 19.2 | 47.8 → 47.6 | 49.3 → 48.8 | 55.9 → 53.4 | 60.8 → 54.1 | 82.9 → 78.4 | ±9.38% → ±7.97% | 20 → 20 | = |
| geozarr bands | 3.1 → 2.9 | 51.1 → 74.5 | 447.6 → 424.2 | 432.5 → 411.3 | 458.4 → 437.0 | 501.1 → 480.9 | ±9.92% → ±9.28% | 20 → 20 | -5.2% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.0 | 305.3 → 305.4 | 305.4 → 305.3 | 305.4 → 305.4 | 305.8 → 305.7 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 408.7 → 412.9 | 441.9 → 431.1 | 441.4 → 440.8 | 454.4 → 457.7 | 483.7 → 485.9 | ±2.22% → ±2.33% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 717.1 → 704.5 | 757.0 → 739.1 | 765.5 → 746.2 | 780.9 → 754.0 | 844.0 → 820.3 | ±2.14% → ±2.19% | 20 → 20 | = |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0–1 → 0 | 0–0K → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 57 | 0 | 200, 206 |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geotiff rendering | `/stac/indicators/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-geotiff.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/styled-geotiff-style.json` | 20 | 0 | 0 | mocked |
| mirrored selection | `/stac/indicators/mirrored.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/mirrored.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 10735K | 206 |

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
