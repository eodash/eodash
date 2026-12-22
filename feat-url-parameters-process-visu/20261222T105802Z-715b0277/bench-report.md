### Benchmarks

Previous run → this run. Baseline [`947695ad98cbef8af92de9a33d76bd13944f3f41`](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41), 2026-12-22T10:32:20.957Z.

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
| explore item | 200.5 → 231.4 | 4.1 → 3.3 | 4.9 → 4.3 | 5.1 → 4.5 | 5.5 → 5.3 | 7.1 → 6.2 | ±7.91% → ±10.03% | 20 → 20 | -12.4% |
| date snap | 150.8 → 148.3 | 3.0 → 3.3 | 6.4 → 6.8 | 7.1 → 7.3 | 8.3 → 6.9 | 10.6 → 15.4 | ±12.15% → ±16.03% | 20 → 20 | = |
| layer datetime | 113.3 → 102.6 | 8.5 → 8.6 | 8.7 → 9.6 | 8.9 → 9.9 | 8.7 → 10.9 | 10.4 → 12.6 | ±2.81% → ±6.34% | 20 → 20 | +10.9% |
| links=1 | 67.6 → 71.7 | 13.2 → 13.0 | 15.2 → 13.3 | 14.9 → 14.1 | 16.3 → 15.5 | 17.0 → 16.4 | ±4.74% → ±4.47% | 20 → 20 | -12.5% |
| links=10 | 68.5 → 70.4 | 13.3 → 13.3 | 13.8 → 13.6 | 14.7 → 14.3 | 16.5 → 15.3 | 17.3 → 17.1 | ±5.00% → ±4.08% | 20 → 20 | = |
| links=100 | 57.9 → 57.1 | 15.2 → 15.5 | 18.0 → 18.1 | 17.4 → 17.6 | 18.6 → 18.7 | 19.4 → 19.7 | ±4.06% → ±3.67% | 20 → 20 | = |
| poi selection | 21.9 → 18.9 | 34.2 → 34.6 | 46.4 → 55.6 | 48.1 → 55.1 | 57.1 → 62.7 | 75.7 → 71.8 | ±11.47% → ±8.98% | 20 → 20 | = |
| vector rendering | 18.5 → 18.4 | 47.8 → 46.7 | 49.3 → 52.7 | 55.9 → 55.0 | 60.8 → 61.0 | 82.9 → 65.9 | ±9.38% → ±5.65% | 20 → 20 | = |
| select indicator | 15.7 → 11.5 | 45.9 → 62.5 | 63.9 → 96.3 | 72.2 → 96.6 | 72.7 → 120.1 | 161.5 → 174.9 | ±20.51% → ±16.19% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.3 → 305.3 | 305.4 → 305.4 | 305.4 → 305.4 | 305.8 → 306.2 | ±0.03% → ±0.04% | 20 → 20 | = |
| geozarr bands | 3.1 → 2.1 | 51.1 → 421.4 | 447.6 → 453.8 | 432.5 → 472.7 | 458.4 → 468.2 | 501.1 → 702.9 | ±9.92% → ±6.81% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.1 | 408.7 → 444.1 | 441.9 → 474.7 | 441.4 → 479.1 | 454.4 → 489.0 | 483.7 → 556.3 | ±2.22% → ±2.58% | 20 → 20 | +7.4% |
| mirrored selection | 1.3 → 1.2 | 717.1 → 730.1 | 757.0 → 804.1 | 765.5 → 805.5 | 780.9 → 834.8 | 844.0 → 905.8 | ±2.14% → ±2.84% | 20 → 20 | +6.2% |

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
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| mosaic scrub | 1 → 1 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10–12** | **0 → 0** |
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
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| mosaic scrub | `/raster/collections/mosaicked/WebMercatorQuad/tilejson.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 60 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 61 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 61 | 0 | 200, 206 |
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
