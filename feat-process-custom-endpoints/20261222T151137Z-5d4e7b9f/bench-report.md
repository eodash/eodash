### Benchmarks

Previous run → this run. Baseline [`6d2eb68ec07169c90b3e8606d93b78d2687dbd47`](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47), 2026-12-22T15:06:36.022Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=10, links=1, links=100: scales with the number of layers a collection contributes
- vector rendering, geotiff rendering: draws a styled layer of each source type
- poi selection: selecting a POI indicator builds the observation points layer
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 184.5 → 149.4 | 4.0 → 5.0 | 5.6 → 6.4 | 6.0 → 7.4 | 6.7 → 8.6 | 13.2 → 17.7 | ±18.88% → ±20.53% | 20 → 20 | = |
| date snap | 114.0 → 109.8 | 3.0 → 5.1 | 9.8 → 9.4 | 9.5 → 9.7 | 10.2 → 11.1 | 12.1 → 13.8 | ±8.59% → ±11.76% | 20 → 20 | = |
| layer datetime | 104.3 → 103.3 | 8.5 → 8.5 | 8.7 → 8.8 | 11.1 → 10.3 | 9.8 → 11.2 | 37.6 → 22.1 | ±32.74% → ±16.35% | 20 → 20 | = |
| links=10 | 72.8 → 61.3 | 13.3 → 13.7 | 13.5 → 17.3 | 13.8 → 16.5 | 13.6 → 17.5 | 15.7 → 18.1 | ±2.38% → ±4.54% | 20 → 20 | +27.8% |
| links=1 | 70.6 → 58.4 | 13.1 → 15.3 | 13.4 → 17.1 | 14.3 → 17.1 | 15.8 → 17.4 | 17.0 → 18.2 | ±4.69% → ±1.57% | 20 → 20 | +28.1% |
| links=100 | 62.0 → 54.3 | 15.1 → 16.5 | 15.5 → 18.9 | 16.2 → 18.5 | 16.7 → 19.2 | 18.8 → 20.8 | ±3.55% → ±3.03% | 20 → 20 | +22.0% |
| vector rendering | 19.1 → 16.9 | 47.7 → 46.7 | 48.9 → 59.2 | 53.9 → 60.9 | 52.1 → 63.8 | 89.4 → 94.3 | ±9.93% → ±9.14% | 20 → 20 | = |
| poi selection | 23.9 → 16.1 | 31.5 → 53.1 | 43.8 → 59.0 | 43.5 → 63.9 | 47.3 → 66.1 | 60.0 → 106.8 | ±9.33% → ±9.73% | 20 → 20 | +34.9% |
| geozarr bands | 2.3 → 2.9 | 417.2 → 91.3 | 439.8 → 486.7 | 439.2 → 453.7 | 445.8 → 494.1 | 456.8 → 556.3 | ±1.09% → ±12.82% | 20 → 20 | +10.7% |
| select indicator | 13.7 → 7.2 | 48.4 → 111.1 | 62.4 → 134.0 | 84.3 → 143.4 | 113.6 → 143.4 | 173.1 → 243.7 | ±20.52% → ±10.42% | 20 → 20 | +114.7% |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.0 | 305.3 → 305.3 | 305.3 → 305.3 | 305.4 → 305.3 | 305.7 → 305.6 | ±0.02% → ±0.02% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.0 | 399.1 → 454.4 | 432.9 → 510.7 | 440.1 → 507.2 | 452.2 → 517.7 | 485.2 → 535.6 | ±2.52% → ±1.91% | 20 → 20 | +18.0% |
| mirrored selection | 1.3 → 1.0 | 693.8 → 961.6 | 745.8 → 1002.5 | 757.5 → 1021.3 | 775.3 → 1051.6 | 850.5 → 1138.2 | ±2.82% → ±2.47% | 20 → 20 | +34.4% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| **geozarr bands** | **0 → 0** | **10–11 → 1–10** | **0 → 0** |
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
| links=10 | `/stac/indicators/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0010.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
| links=1 | `/stac/indicators/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0001.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000006.json` | 20 | 0 | 0 | mocked |
| links=100 | `/stac/indicators/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/sub-0100.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000012.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 54 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 55 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 55 | 0 | 200, 206 |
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
|  | `/tests/support/assets/mirror.parquet` | 0 | 100 | 11652K | 206 |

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
