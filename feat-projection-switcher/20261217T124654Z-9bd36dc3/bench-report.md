### Benchmarks

Previous run → this run. Baseline [`b88eacc6593a17b1fd1d9c655c902f33b750143a`](https://github.com/eodash/eodash/commit/b88eacc6593a17b1fd1d9c655c902f33b750143a), 2026-12-17T12:35:18.723Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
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
| date snap | 99.8 → 160.9 | 5.3 → 3.0 | 11.8 → 6.4 | 11.0 → 6.5 | 12.7 → 6.5 | 20.1 → 9.3 | ±15.02% → ±8.33% | 20 → 20 | -45.8% |
| explore item | 135.4 → 190.0 | 5.3 → 3.9 | 7.0 → 5.1 | 8.2 → 5.7 | 9.1 → 6.4 | 17.9 → 12.0 | ±18.83% → ±16.66% | 20 → 20 | -27.9% |
| layer datetime | 93.6 → 111.0 | 8.8 → 8.5 | 9.7 → 8.6 | 12.5 → 9.3 | 12.6 → 8.7 | 42.0 → 16.1 | ±32.71% → ±10.14% | 20 → 20 | -10.9% |
| links=1 | 64.9 → 62.4 | 13.3 → 13.2 | 16.7 → 16.8 | 15.6 → 16.2 | 16.9 → 17.2 | 17.9 → 17.8 | ±5.18% → ±4.46% | 20 → 20 | = |
| links=10 | 66.1 → 66.1 | 13.7 → 13.4 | 14.8 → 15.1 | 15.3 → 15.3 | 16.8 → 17.0 | 17.4 → 17.6 | ±4.54% → ±5.20% | 20 → 20 | = |
| links=100 | 54.0 → 54.2 | 16.5 → 16.1 | 18.6 → 18.6 | 18.6 → 18.5 | 19.1 → 19.0 | 20.7 → 20.2 | ±2.69% → ±2.53% | 20 → 20 | = |
| poi selection | 15.7 → 22.1 | 43.5 → 32.4 | 65.3 → 46.4 | 66.6 → 47.1 | 70.3 → 55.5 | 104.0 → 63.3 | ±10.65% → ±9.41% | 20 → 20 | -29.0% |
| vector rendering | 16.7 → 19.1 | 49.0 → 47.4 | 58.6 → 49.1 | 60.8 → 53.4 | 65.8 → 54.8 | 77.9 → 79.5 | ±6.73% → ±7.71% | 20 → 20 | -16.4% |
| select indicator | 8.7 → 13.4 | 64.0 → 52.1 | 122.3 → 67.8 | 122.2 → 80.5 | 141.3 → 101.6 | 158.7 → 120.7 | ±10.66% → ±14.09% | 20 → 20 | -44.6% |
| mosaic scrub | 3.3 → 3.3 | 305.1 → 305.2 | 305.2 → 305.3 | 305.3 → 305.4 | 305.4 → 305.4 | 305.7 → 305.9 | ±0.03% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.2 → 2.3 | 422.6 → 405.4 | 448.8 → 444.4 | 467.7 → 442.3 | 471.2 → 454.5 | 647.8 → 488.8 | ±5.58% → ±2.11% | 20 → 20 | = |
| geozarr bands | 4.6 → 2.2 | 47.5 → 434.4 | 434.2 → 458.2 | 391.0 → 457.6 | 452.9 → 463.1 | 523.2 → 488.7 | ±17.46% → ±1.30% | 20 → 20 | = |
| mirrored selection | 1.1 → 1.3 | 807.0 → 720.4 | 851.4 → 759.1 | 877.7 → 760.4 | 917.8 → 778.2 | 1031.7 → 840.4 | ±3.29% → ±1.94% | 20 → 20 | -10.8% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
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
