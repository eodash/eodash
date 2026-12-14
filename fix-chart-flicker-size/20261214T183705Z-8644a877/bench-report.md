### Benchmarks

Previous run → this run. Baseline [`512dbc0d83be9a50c7737c191aa8436b1a290b98`](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98), 2026-12-10T13:31:07.803Z.

- date snap: moving the date rebuilds all six collections' layers
- explore item: selecting a catalog item renders its layer
- layer datetime: changing one layer's date replaces only that layer
- links=1, links=10, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- select indicator: loads a multi-collection indicator and its widgets
- vector rendering, geotiff rendering: draws a styled layer of each source type
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- geozarr bands: dragging a band rebuilds the source
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| date snap | 93.7 → 155.8 | 6.4 → 3.4 | 11.9 → 6.6 | 11.6 → 6.6 | 13.9 → 6.7 | 19.2 → 8.2 | ±13.70% → ±6.24% | 20 → 20 | -44.8% |
| explore item | 122.3 → 203.4 | 6.2 → 4.0 | 8.2 → 4.8 | 8.7 → 5.3 | 9.6 → 5.1 | 16.6 → 12.9 | ±14.09% → ±19.75% | 20 → 20 | -41.1% |
| layer datetime | 91.9 → 111.5 | 8.8 → 8.5 | 11.0 → 8.6 | 13.1 → 9.0 | 12.4 → 8.8 | 50.4 → 11.2 | ±39.00% → ±4.48% | 20 → 20 | -21.0% |
| links=1 | 58.0 → 71.5 | 16.6 → 13.0 | 17.2 → 13.4 | 17.2 → 14.1 | 17.3 → 15.3 | 18.5 → 16.0 | ±1.22% → ±3.84% | 20 → 20 | -22.4% |
| links=10 | 62.6 → 71.3 | 14.0 → 13.3 | 16.9 → 13.5 | 16.1 → 14.1 | 17.4 → 14.3 | 18.0 → 16.7 | ±4.61% → ±3.89% | 20 → 20 | -20.1% |
| links=100 | 52.4 → 61.3 | 17.0 → 15.2 | 19.0 → 16.0 | 19.2 → 16.4 | 19.8 → 16.9 | 23.4 → 19.2 | ±4.30% → ±3.69% | 20 → 20 | -16.0% |
| poi selection | 14.8 → 24.0 | 47.7 → 35.3 | 67.8 → 41.9 | 69.1 → 42.2 | 75.8 → 44.1 | 87.6 → 54.1 | ±6.91% → ±5.74% | 20 → 20 | -38.3% |
| select indicator | 6.8 → 16.2 | 131.6 → 43.2 | 144.7 → 62.3 | 148.4 → 67.4 | 152.3 → 68.7 | 182.6 → 119.7 | ±4.06% → ±15.52% | 20 → 20 | -57.0% |
| vector rendering | 17.0 → 19.2 | 47.9 → 48.2 | 58.8 → 49.3 | 60.2 → 53.2 | 64.1 → 52.3 | 89.7 → 76.8 | ±7.79% → ±7.49% | 20 → 20 | -16.2% |
| mosaic scrub | 3.3 → 3.3 | 305.0 → 305.1 | 305.3 → 305.3 | 305.3 → 305.4 | 305.4 → 305.4 | 305.8 → 305.7 | ±0.04% → ±0.03% | 20 → 20 | = |
| geotiff rendering | 2.0 → 2.2 | 439.6 → 405.5 | 488.7 → 456.1 | 494.0 → 453.8 | 503.9 → 473.1 | 557.9 → 508.5 | ±2.76% → ±2.99% | 20 → 20 | -6.7% |
| geozarr bands | 3.8 → 2.3 | 57.1 → 409.7 | 483.5 → 434.3 | 423.9 → 432.4 | 488.5 → 436.8 | 510.1 → 455.6 | ±16.69% → ±1.13% | 20 → 20 | -10.2% |
| mirrored selection | 0.9 → 1.3 | 986.1 → 724.6 | 1036.9 → 757.5 | 1057.0 → 767.7 | 1083.8 → 769.6 | 1172.1 → 867.3 | ±2.19% → ±2.56% | 20 → 20 | -27.0% |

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
| select indicator | 7 → 7 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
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
