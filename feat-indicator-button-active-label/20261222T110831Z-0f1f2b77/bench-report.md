### Benchmarks

Previous run → this run. Baseline [`947695ad98cbef8af92de9a33d76bd13944f3f41`](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41), 2026-12-22T10:32:20.957Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- geozarr bands: dragging a band rebuilds the source
- vector rendering, geotiff rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 200.5 → 170.8 | 4.1 → 3.9 | 4.9 → 5.8 | 5.1 → 6.8 | 5.5 → 6.3 | 7.1 → 18.4 | ±7.91% → ±26.33% | 20 → 20 | = |
| date snap | 150.8 → 110.7 | 3.0 → 6.9 | 6.4 → 9.3 | 7.1 → 9.3 | 8.3 → 10.5 | 10.6 → 12.5 | ±12.15% → ±8.55% | 20 → 20 | +47.2% |
| layer datetime | 113.3 → 95.8 | 8.5 → 8.8 | 8.7 → 9.2 | 8.9 → 12.0 | 8.7 → 12.2 | 10.4 → 37.8 | ±2.81% → ±29.82% | 20 → 20 | +5.7% |
| links=1 | 67.6 → 60.0 | 13.2 → 13.7 | 15.2 → 17.0 | 14.9 → 16.7 | 16.3 → 17.4 | 17.0 → 18.6 | ±4.74% → ±3.37% | 20 → 20 | +12.2% |
| links=10 | 68.5 → 61.3 | 13.3 → 14.0 | 13.8 → 17.0 | 14.7 → 16.4 | 16.5 → 17.1 | 17.3 → 17.6 | ±5.00% → ±3.45% | 20 → 20 | +23.3% |
| links=100 | 57.9 → 55.4 | 15.2 → 16.2 | 18.0 → 18.4 | 17.4 → 18.2 | 18.6 → 18.8 | 19.4 → 21.0 | ±4.06% → ±3.52% | 20 → 20 | = |
| geozarr bands | 3.1 → 4.2 | 51.1 → 44.2 | 447.6 → 428.8 | 432.5 → 400.6 | 458.4 → 454.7 | 501.1 → 478.9 | ±9.92% → ±14.39% | 20 → 20 | -4.2% |
| vector rendering | 18.5 → 17.2 | 47.8 → 48.0 | 49.3 → 58.5 | 55.9 → 60.3 | 60.8 → 65.9 | 82.9 → 92.1 | ±9.38% → ±9.80% | 20 → 20 | = |
| poi selection | 21.9 → 15.6 | 34.2 → 53.6 | 46.4 → 62.3 | 48.1 → 65.0 | 57.1 → 68.6 | 75.7 → 81.5 | ±11.47% → ±6.10% | 20 → 20 | +34.4% |
| select indicator | 15.7 → 7.2 | 45.9 → 100.1 | 63.9 → 136.0 | 72.2 → 140.8 | 72.7 → 149.2 | 161.5 → 191.4 | ±20.51% → ±6.87% | 20 → 20 | +113.1% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.3 → 305.4 | 305.4 → 305.4 | 305.4 → 305.4 | 305.8 → 305.7 | ±0.03% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 408.7 → 413.1 | 441.9 → 437.4 | 441.4 → 437.2 | 454.4 → 446.0 | 483.7 → 471.8 | ±2.22% → ±1.81% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.3 | 717.1 → 693.5 | 757.0 → 747.9 | 765.5 → 752.3 | 780.9 → 770.5 | 844.0 → 852.6 | ±2.14% → ±2.71% | 20 → 20 | = |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0–1 → 0 | 0–0K → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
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
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 54 | 0 | 200, 206 |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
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
