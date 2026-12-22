# Changelog

## [0.2.1](https://github.com/eodash/eodash/compare/stac-v0.2.0...stac-v0.2.1) (2026-12-22)


### Features

* Align the 3D globe with the 2D map ([#520](https://github.com/eodash/eodash/issues/520)) ([3694c83](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad))
* Migrate mosaic layer creation to `@eodash/stac` and integrate Collection rasterform ([#518](https://github.com/eodash/eodash/issues/518)) ([2c245b9](https://github.com/eodash/eodash/commit/2c245b9bc376783753255bab7a170801c9bff320))


### Bug Fixes

* auto-create empty jsonform for legend-only styles and rasterforms ([#512](https://github.com/eodash/eodash/issues/512)) ([d753bb0](https://github.com/eodash/eodash/commit/d753bb097d99ba7bbc411bef23266af875f30782))
* geozarr asset pass projection ([#529](https://github.com/eodash/eodash/issues/529)) ([eb93f66](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4))
* open parquet mirrors with non matching file:size ([#537](https://github.com/eodash/eodash/issues/537)) ([512dbc0](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98))
* vector tile layers locations and tooltips ([#508](https://github.com/eodash/eodash/issues/508)) ([6ab2932](https://github.com/eodash/eodash/commit/6ab2932bccea1b366a05890051e1df31b2c3ffcb))

## [0.2.0](https://github.com/eodash/eodash/compare/stac-v0.1.0...stac-v0.2.0) (2026-10-28)


### Features

* generate_map_from_stac tool to expose eodash/stac package via mcp ([#484](https://github.com/eodash/eodash/issues/484)) ([97b04d9](https://github.com/eodash/eodash/commit/97b04d93c274a45c21832ec6c20ff009137a39d4))
* Render GeoZarr dimensions ([#498](https://github.com/eodash/eodash/issues/498)) ([e880fd7](https://github.com/eodash/eodash/commit/e880fd7aa750ebb66202660e5accf4435a08b5d7))
* Vector source GeoJSON re-fetch with url_key ([#486](https://github.com/eodash/eodash/issues/486)) ([c20e0bd](https://github.com/eodash/eodash/commit/c20e0bd5461962e8a2351fc787a8c67562753b5f))


### Bug Fixes

* Introduce `layerExtent` in `BuildCtx` & enhance explore template performance  ([#500](https://github.com/eodash/eodash/issues/500)) ([c8936b4](https://github.com/eodash/eodash/commit/c8936b4d9007b126fd6b12aa581fd85401f6f55c))
* token exhaustion and payload bloat in generate_map_from_stac ([#495](https://github.com/eodash/eodash/issues/495)) ([a537a5f](https://github.com/eodash/eodash/commit/a537a5ff6898ee9596f4b4230abe27d5898f1f92))
