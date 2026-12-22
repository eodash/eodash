### Benchmarks

Previous run → this run. Baseline [`3f77dcb3bd60cd21e5b74f7a47e5ded972460819`](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819), 2026-12-21T12:27:06.866Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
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
| date snap | 104.8 → 150.8 | 7.4 → 3.0 | 9.4 → 6.4 | 9.8 → 7.1 | 10.5 → 8.3 | 14.0 → 10.6 | ±8.41% → ±12.15% | 20 → 20 | -32.4% |
| explore item | 187.1 → 200.5 | 3.7 → 4.1 | 5.3 → 4.9 | 5.9 → 5.1 | 6.0 → 5.5 | 15.0 → 7.1 | ±21.71% → ±7.91% | 20 → 20 | = |
| layer datetime | 98.6 → 113.3 | 8.7 → 8.5 | 8.8 → 8.7 | 11.8 → 8.9 | 11.7 → 8.7 | 39.7 → 10.4 | ±32.74% → ±2.81% | 20 → 20 | = |
| links=1 | 69.3 → 67.6 | 13.2 → 13.2 | 13.5 → 15.2 | 14.6 → 14.9 | 16.4 → 16.3 | 16.9 → 17.0 | ±4.83% → ±4.74% | 20 → 20 | = |
| links=10 | 69.4 → 68.5 | 13.5 → 13.3 | 13.7 → 13.8 | 14.5 → 14.7 | 15.5 → 16.5 | 17.2 → 17.3 | ±4.33% → ±5.00% | 20 → 20 | = |
| links=100 | 54.4 → 57.9 | 15.9 → 15.2 | 18.8 → 18.0 | 18.4 → 17.4 | 19.0 → 18.6 | 19.4 → 19.4 | ±2.71% → ±4.06% | 20 → 20 | -4.3% |
| poi selection | 18.0 → 21.9 | 43.7 → 34.2 | 54.3 → 46.4 | 57.5 → 48.1 | 61.9 → 57.1 | 95.8 → 75.7 | ±10.47% → ±11.47% | 20 → 20 | -14.6% |
| select indicator | 8.8 → 15.7 | 67.9 → 45.9 | 122.8 → 63.9 | 118.7 → 72.2 | 128.2 → 72.7 | 153.4 → 161.5 | ±8.80% → ±20.51% | 20 → 20 | -48.0% |
| vector rendering | 18.1 → 18.5 | 46.9 → 47.8 | 52.8 → 49.3 | 57.1 → 55.9 | 58.9 → 60.8 | 95.5 → 82.9 | ±10.50% → ±9.38% | 20 → 20 | = |
| geozarr bands | 4.7 → 3.1 | 45.7 → 51.1 | 440.0 → 447.6 | 382.8 → 432.5 | 446.4 → 458.4 | 453.1 → 501.1 | ±17.20% → ±9.92% | 20 → 20 | +1.7% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.2 → 305.3 | 305.2 → 305.4 | 305.3 → 305.4 | 305.5 → 305.8 | ±0.02% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.3 | 417.5 → 408.7 | 434.4 → 441.9 | 439.3 → 441.4 | 446.3 → 454.4 | 487.7 → 483.7 | ±2.07% → ±2.22% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.3 | 797.5 → 717.1 | 837.2 → 757.0 | 846.5 → 765.5 | 855.4 → 780.9 | 947.3 → 844.0 | ±2.18% → ±2.14% | 20 → 20 | -9.6% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| **explore item** | **0 → 0** | **0 → 0–1** | **0 → 0–0K** |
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
| date snap | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000015.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000018.json` | 20 | 0 | 0 | mocked |
| explore item | `/tests/support/assets/tile.png` | 0 | 1 | 0K | 200 |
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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11041K | 206 |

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
