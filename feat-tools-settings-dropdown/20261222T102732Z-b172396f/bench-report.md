### Benchmarks

Previous run → this run. Baseline [`3f77dcb3bd60cd21e5b74f7a47e5ded972460819`](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819), 2026-12-21T12:27:06.866Z.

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
| explore item | 187.1 → 192.4 | 3.7 → 3.9 | 5.3 → 4.9 | 5.9 → 5.6 | 6.0 → 6.2 | 15.0 → 11.7 | ±21.71% → ±16.53% | 20 → 20 | = |
| date snap | 104.8 → 106.7 | 7.4 → 4.4 | 9.4 → 9.8 | 9.8 → 9.9 | 10.5 → 10.2 | 14.0 → 15.3 | ±8.41% → ±9.69% | 20 → 20 | = |
| layer datetime | 98.6 → 115.0 | 8.7 → 8.5 | 8.8 → 8.6 | 11.8 → 8.7 | 11.7 → 8.8 | 39.7 → 9.6 | ±32.74% → ±1.47% | 20 → 20 | -2.3% |
| links=1 | 69.3 → 69.6 | 13.2 → 13.1 | 13.5 → 13.3 | 14.6 → 14.5 | 16.4 → 16.5 | 16.9 → 17.1 | ±4.83% → ±5.34% | 20 → 20 | = |
| links=10 | 69.4 → 71.3 | 13.5 → 13.3 | 13.7 → 13.6 | 14.5 → 14.1 | 15.5 → 13.9 | 17.2 → 16.9 | ±4.33% → ±3.88% | 20 → 20 | -0.7% |
| links=100 | 54.4 → 62.9 | 15.9 → 15.1 | 18.8 → 15.4 | 18.4 → 15.9 | 19.0 → 16.2 | 19.4 → 17.7 | ±2.71% → ±2.67% | 20 → 20 | -18.1% |
| poi selection | 18.0 → 22.2 | 43.7 → 32.6 | 54.3 → 46.5 | 57.5 → 47.0 | 61.9 → 50.7 | 95.8 → 70.9 | ±10.47% → ±10.24% | 20 → 20 | -14.4% |
| select indicator | 8.8 → 13.6 | 67.9 → 46.9 | 122.8 → 68.1 | 118.7 → 81.1 | 128.2 → 99.6 | 153.4 → 152.2 | ±8.80% → ±16.64% | 20 → 20 | -44.5% |
| vector rendering | 18.1 → 17.9 | 46.9 → 47.5 | 52.8 → 52.3 | 57.1 → 57.7 | 58.9 → 65.5 | 95.5 → 86.8 | ±10.50% → ±9.42% | 20 → 20 | = |
| geozarr bands | 4.7 → 3.1 | 45.7 → 53.0 | 440.0 → 440.8 | 382.8 → 423.7 | 446.4 → 444.3 | 453.1 → 484.2 | ±17.20% → ±9.75% | 20 → 20 | = |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.2 | 305.2 → 305.3 | 305.2 → 305.4 | 305.3 → 305.4 | 305.5 → 305.8 | ±0.02% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.3 → 2.2 | 417.5 → 420.8 | 434.4 → 452.3 | 439.3 → 451.7 | 446.3 → 464.3 | 487.7 → 483.5 | ±2.07% → ±1.82% | 20 → 20 | = |
| mirrored selection | 1.2 → 1.3 | 797.5 → 731.1 | 837.2 → 751.3 | 846.5 → 776.9 | 855.4 → 795.3 | 947.3 → 922.6 | ±2.18% → ±3.26% | 20 → 20 | -10.3% |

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
