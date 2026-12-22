### Benchmarks

Previous run → this run. Baseline [`947695ad98cbef8af92de9a33d76bd13944f3f41`](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41), 2026-12-22T10:32:20.957Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- geozarr bands: dragging a band rebuilds the source
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 200.5 → 185.1 | 4.1 → 3.7 | 4.9 → 5.6 | 5.1 → 5.6 | 5.5 → 5.8 | 7.1 → 7.7 | ±7.91% → ±8.54% | 20 → 20 | = |
| date snap | 150.8 → 104.1 | 3.0 → 5.4 | 6.4 → 9.9 | 7.1 → 10.6 | 8.3 → 11.8 | 10.6 → 19.8 | ±12.15% → ±16.24% | 20 → 20 | +55.9% |
| layer datetime | 113.3 → 100.5 | 8.5 → 8.5 | 8.7 → 8.9 | 8.9 → 11.7 | 8.7 → 10.9 | 10.4 → 39.6 | ±2.81% → ±32.46% | 20 → 20 | +2.3% |
| links=1 | 67.6 → 69.7 | 13.2 → 13.3 | 15.2 → 13.7 | 14.9 → 14.5 | 16.3 → 15.1 | 17.0 → 17.1 | ±4.74% → ±4.28% | 20 → 20 | = |
| links=10 | 68.5 → 68.6 | 13.3 → 13.5 | 13.8 → 14.0 | 14.7 → 14.7 | 16.5 → 16.0 | 17.3 → 16.7 | ±5.00% → ±3.74% | 20 → 20 | = |
| links=100 | 57.9 → 56.2 | 15.2 → 15.2 | 18.0 → 18.0 | 17.4 → 18.0 | 18.6 → 18.2 | 19.4 → 23.6 | ±4.06% → ±4.97% | 20 → 20 | = |
| geozarr bands | 3.1 → 4.4 | 51.1 → 41.0 | 447.6 → 407.7 | 432.5 → 378.5 | 458.4 → 416.7 | 501.1 → 467.8 | ±9.92% → ±14.33% | 20 → 20 | -8.9% |
| poi selection | 21.9 → 18.4 | 34.2 → 41.6 | 46.4 → 55.8 | 48.1 → 55.8 | 57.1 → 62.0 | 75.7 → 73.4 | ±11.47% → ±7.90% | 20 → 20 | = |
| vector rendering | 18.5 → 18.2 | 47.8 → 46.2 | 49.3 → 51.7 | 55.9 → 56.6 | 60.8 → 61.6 | 82.9 → 86.2 | ±9.38% → ±9.15% | 20 → 20 | = |
| select indicator | 15.7 → 10.6 | 45.9 → 55.6 | 63.9 → 109.4 | 72.2 → 104.7 | 72.7 → 129.8 | 161.5 → 158.4 | ±20.51% → ±14.42% | 20 → 20 | +71.3% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.3 → 305.3 | 305.4 → 305.5 | 305.4 → 305.5 | 305.8 → 306.8 | ±0.03% → ±0.06% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.4 | 408.7 → 400.0 | 441.9 → 424.0 | 441.4 → 424.2 | 454.4 → 429.6 | 483.7 → 445.1 | ±2.22% → ±1.28% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.4 | 717.1 → 653.2 | 757.0 → 695.6 | 765.5 → 704.5 | 780.9 → 711.3 | 844.0 → 851.2 | ±2.14% → ±3.28% | 20 → 20 | -8.1% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0–1 → 0 | 0–0K → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 1–12** | **0 → 0** |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 55 | 0 | 206, 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 55 | 0 | 206, 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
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
