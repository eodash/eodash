### Benchmarks

Previous run → this run. Baseline [`6d2eb68ec07169c90b3e8606d93b78d2687dbd47`](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47), 2026-12-22T15:06:36.022Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- select indicator: loads a multi-collection indicator and its widgets
- geozarr bands: dragging a band rebuilds the source
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 184.5 → 191.1 | 4.0 → 4.1 | 5.6 → 5.2 | 6.0 → 5.3 | 6.7 → 5.8 | 13.2 → 7.6 | ±18.88% → ±7.27% | 20 → 20 | = |
| date snap | 114.0 → 104.9 | 3.0 → 4.4 | 9.8 → 10.5 | 9.5 → 10.5 | 10.2 → 12.5 | 12.1 → 16.1 | ±8.59% → ±13.84% | 20 → 20 | +6.6% |
| layer datetime | 104.3 → 100.5 | 8.5 → 8.6 | 8.7 → 8.9 | 11.1 → 13.8 | 9.8 → 11.8 | 37.6 → 76.1 | ±32.74% → ±62.07% | 20 → 20 | = |
| links=1 | 70.6 → 68.7 | 13.1 → 13.1 | 13.4 → 13.5 | 14.3 → 14.7 | 15.8 → 16.4 | 17.0 → 17.0 | ±4.69% → ±4.99% | 20 → 20 | = |
| links=10 | 72.8 → 66.5 | 13.3 → 13.5 | 13.5 → 14.9 | 13.8 → 15.1 | 13.6 → 16.1 | 15.7 → 17.3 | ±2.38% → ±4.15% | 20 → 20 | +10.4% |
| links=100 | 62.0 → 54.4 | 15.1 → 16.2 | 15.5 → 18.7 | 16.2 → 18.4 | 16.7 → 18.8 | 18.8 → 20.2 | ±3.55% → ±2.42% | 20 → 20 | +21.0% |
| poi selection | 23.9 → 16.3 | 31.5 → 43.6 | 43.8 → 61.3 | 43.5 → 65.7 | 47.3 → 67.7 | 60.0 → 146.2 | ±9.33% → ±17.31% | 20 → 20 | +40.2% |
| vector rendering | 19.1 → 17.4 | 47.7 → 46.9 | 48.9 → 57.3 | 53.9 → 58.5 | 52.1 → 62.1 | 89.4 → 80.7 | ±9.93% → ±6.97% | 20 → 20 | = |
| select indicator | 13.7 → 10.1 | 48.4 → 63.5 | 62.4 → 113.5 | 84.3 → 109.0 | 113.6 → 130.6 | 173.1 → 162.5 | ±20.52% → ±13.89% | 20 → 20 | = |
| geozarr bands | 2.3 → 2.8 | 417.2 → 71.9 | 439.8 → 440.9 | 439.2 → 432.0 | 445.8 → 462.3 | 456.8 → 479.8 | ±1.09% → ±9.38% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.1 | 305.3 → 305.3 | 305.3 → 305.3 | 305.4 → 305.3 | 305.7 → 305.7 | ±0.02% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 399.1 → 418.5 | 432.9 → 449.2 | 440.1 → 453.4 | 452.2 → 464.3 | 485.2 → 507.2 | ±2.52% → ±2.39% | 20 → 20 | = |
| mirrored selection | 1.3 → 1.1 | 693.8 → 812.9 | 745.8 → 866.3 | 757.5 → 884.3 | 775.3 → 917.8 | 850.5 → 1065.6 | ±2.82% → ±3.42% | 20 → 20 | +16.1% |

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
| **geozarr bands** | **0 → 0** | **10–11 → 3–12** | **0 → 0** |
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
| select indicator | `/stac/indicators/multi.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/multi-c0.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c1.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/multi-c2.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000003.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 57 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 59 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 59 | 0 | 200, 206 |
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
