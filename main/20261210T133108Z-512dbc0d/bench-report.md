### Benchmarks

Previous run → this run. Baseline [`8d5073543024515ee9033cd805df5a594f37a067`](https://github.com/eodash/eodash/commit/8d5073543024515ee9033cd805df5a594f37a067), 2026-12-03T15:00:01.439Z.

- explore item: selecting a catalog item renders its layer
- date snap: moving the date rebuilds all six collections' layers
- layer datetime: changing one layer's date replaces only that layer
- links=10, links=1, links=100: scales with the number of layers a collection contributes
- poi selection: selecting a POI indicator builds the observation points layer
- vector rendering, geotiff rendering: draws a styled layer of each source type
- geozarr bands: dragging a band rebuilds the source
- select indicator: loads a multi-collection indicator and its widgets
- mosaic scrub: scrubbing the time range rebuilds the mosaic layer
- mirrored selection: selecting a mirrored indicator decodes its items and builds a layer

| benchmark | hz | min | p50 | mean | p75 | p99 | rme | samples | median Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| explore item | 194.7 → 122.3 | 3.9 → 6.2 | 4.9 → 8.2 | 5.6 → 8.7 | 5.5 → 9.6 | 12.9 → 16.6 | ±19.16% → ±14.09% | 20 → 20 | +66.3% |
| date snap | 151.6 → 93.7 | 3.8 → 6.4 | 6.8 → 11.9 | 6.7 → 11.6 | 7.0 → 13.9 | 7.7 → 19.2 | ±5.48% → ±13.70% | 20 → 20 | +75.7% |
| layer datetime | 105.1 → 91.9 | 8.4 → 8.8 | 8.8 → 11.0 | 10.2 → 13.1 | 10.1 → 12.4 | 23.4 → 50.4 | ±17.89% → ±39.00% | 20 → 20 | +25.1% |
| links=10 | 70.2 → 62.6 | 13.2 → 14.0 | 13.5 → 16.9 | 14.4 → 16.1 | 16.2 → 17.4 | 17.0 → 18.0 | ±4.99% → ±4.61% | 20 → 20 | +25.2% |
| links=1 | 69.3 → 58.0 | 13.0 → 16.6 | 13.6 → 17.2 | 14.6 → 17.2 | 15.8 → 17.3 | 18.0 → 18.5 | ±5.40% → ±1.22% | 20 → 20 | +26.0% |
| links=100 | 59.3 → 52.4 | 15.0 → 17.0 | 17.0 → 19.0 | 17.0 → 19.2 | 18.2 → 19.8 | 20.2 → 23.4 | ±4.25% → ±4.30% | 20 → 20 | +12.1% |
| poi selection | 21.6 → 14.8 | 33.0 → 47.7 | 47.2 → 67.8 | 48.0 → 69.1 | 51.2 → 75.8 | 72.2 → 87.6 | ±9.69% → ±6.91% | 20 → 20 | +43.6% |
| vector rendering | 17.3 → 17.0 | 48.1 → 47.9 | 60.4 → 58.8 | 59.3 → 60.2 | 63.4 → 64.1 | 80.0 → 89.7 | ±7.67% → ±7.79% | 20 → 20 | = |
| geozarr bands | 2.8 → 3.8 | 64.4 → 57.1 | 454.3 → 483.5 | 447.8 → 423.9 | 473.2 → 488.5 | 536.8 → 510.1 | ±9.87% → ±16.69% | 20 → 20 | = |
| select indicator | 9.8 → 6.8 | 47.9 → 131.6 | 117.3 → 144.7 | 114.1 → 148.4 | 132.8 → 152.3 | 175.9 → 182.6 | ±13.52% → ±4.06% | 20 → 20 | +23.3% |
| mosaic scrub | 3.3 → 3.3 | 305.2 → 305.0 | 305.4 → 305.3 | 305.4 → 305.3 | 305.5 → 305.4 | 305.9 → 305.8 | ±0.03% → ±0.04% | 20 → 20 | -0.0% |
| geotiff rendering | 2.1 → 2.0 | 470.8 → 439.6 | 486.5 → 488.7 | 485.7 → 494.0 | 491.9 → 503.9 | 510.8 → 557.9 | ±1.12% → ±2.76% | 20 → 20 | = |
| mirrored selection | 1.2 → 0.9 | 791.3 → 986.1 | 844.6 → 1036.9 | 864.2 → 1057.0 | 909.0 → 1083.8 | 1012.4 → 1172.1 | ±3.79% → ±2.19% | 20 → 20 | +22.8% |

Per run. A range means the runs differ. **Bold** where they do, or where this run did more than the baseline.

| benchmark | requests | fetches | bytes |
| --- | --- | --- | --- |
| explore item | 0 → 0 | 0 → 0 | 0 → 0 |
| date snap | 6 → 6 | 0 → 0 | 0 → 0 |
| layer datetime | 1 → 1 | 0 → 0 | 0 → 0 |
| links=10 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=1 | 3 → 3 | 0 → 0 | 0 → 0 |
| links=100 | 3 → 3 | 0 → 0 | 0 → 0 |
| poi selection | 2 → 2 | 1 → 1 | 0 → 0 |
| vector rendering | 4 → 4 | 1 → 1 | 1123K → 1123K |
| **geozarr bands** | **0 → 0** | **1–10 → 1–10** | **0 → 0** |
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
| poi selection | `/stac/indicators/pois.json` | 20 | 20 | 0 | mocked, 404 |
|  | `/stac/collections/pois.json` | 20 | 0 | 0 | mocked |
| vector rendering | `/stac/indicators/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/collections/styled-vector.json` | 20 | 0 | 0 | mocked |
|  | `/stac/items/item-000009.json` | 20 | 0 | 0 | mocked |
|  | `/styled-vector-style.json` | 20 | 0 | 0 | mocked |
|  | `/tests/support/assets/stormtracker.geojson` | 0 | 20 | 22467K | 200 |
| geozarr bands | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/zarr.json` | 0 | 20 | 0 | 200 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b01/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b03/c/0/0` | 0 | 51 | 0 | 200, 206 |
|  | `/esa-zarr-sentinel-explorer-fra/tests-output/sentinel-2-l2a/S2B_MSIL2A_20260917T142959_N0512_R139_T26WMD_20260917T152722.zarr/measurements/reflectance/r720m/b02/c/0/0` | 0 | 51 | 0 | 200, 206 |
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
