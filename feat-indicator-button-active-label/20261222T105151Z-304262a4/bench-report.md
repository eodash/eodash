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

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 200.5 → 203.9 | 4.1 → 4.0 | 4.9 → 4.8 | 5.1 → 5.3 | 5.5 → 5.1 | 7.1 → 12.7 | ±7.91% → ±19.54% | 20 → 20 | = |
| date snap | 150.8 → 105.7 | 3.0 → 7.3 | 6.4 → 9.8 | 7.1 → 9.6 | 8.3 → 10.0 | 10.6 → 13.0 | ±12.15% → ±6.22% | 20 → 20 | +54.3% |
| layer datetime | 113.3 → 108.3 | 8.5 → 8.5 | 8.7 → 8.8 | 8.9 → 9.4 | 8.7 → 9.6 | 10.4 → 12.3 | ±2.81% → ±5.97% | 20 → 20 | = |
| links=1 | 67.6 → 68.4 | 13.2 → 13.1 | 15.2 → 13.9 | 14.9 → 14.8 | 16.3 → 16.4 | 17.0 → 19.4 | ±4.74% → ±6.05% | 20 → 20 | = |
| links=10 | 68.5 → 69.3 | 13.3 → 13.3 | 13.8 → 13.6 | 14.7 → 14.6 | 16.5 → 16.1 | 17.3 → 17.6 | ±5.00% → ±5.18% | 20 → 20 | = |
| links=100 | 57.9 → 55.2 | 15.2 → 15.5 | 18.0 → 18.6 | 17.4 → 18.2 | 18.6 → 19.0 | 19.4 → 21.2 | ±4.06% → ±4.00% | 20 → 20 | = |
| poi selection | 21.9 → 19.8 | 34.2 → 42.3 | 46.4 → 49.0 | 48.1 → 51.6 | 57.1 → 55.4 | 75.7 → 74.5 | ±11.47% → ±8.07% | 20 → 20 | = |
| vector rendering | 18.5 → 18.8 | 47.8 → 46.7 | 49.3 → 49.5 | 55.9 → 54.3 | 60.8 → 60.0 | 82.9 → 76.3 | ±9.38% → ±7.48% | 20 → 20 | = |
| select indicator | 15.7 → 12.6 | 45.9 → 51.6 | 63.9 → 76.2 | 72.2 → 90.0 | 72.7 → 109.2 | 161.5 → 150.1 | ±20.51% → ±17.71% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.1 | 305.3 → 305.3 | 305.4 → 305.4 | 305.4 → 305.5 | 305.8 → 305.7 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 408.7 → 436.8 | 441.9 → 466.2 | 441.4 → 462.1 | 454.4 → 474.7 | 483.7 → 485.9 | ±2.22% → ±1.64% | 20 → 20 | +5.5% |
| geozarr bands | 3.1 → 2.1 | 51.1 → 443.8 | 447.6 → 474.0 | 432.5 → 486.9 | 458.4 → 508.1 | 501.1 → 545.5 | ±9.92% → ±2.91% | 20 → 20 | +5.9% |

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
| geotiff rendering | 4 → 4 | 0 → 0 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **1–10 → 10** | **0 → 0** |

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
