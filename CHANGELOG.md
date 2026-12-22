# Changelog


## [5.11.0](https://github.com/eodash/eodash/compare/eodash-v5.10.0...eodash-v5.11.0) (2026-12-22)


### Features

* add support for comparepoi compareindicator in url query params ([#526](https://github.com/eodash/eodash/issues/526)) ([3c22b69](https://github.com/eodash/eodash/commit/3c22b691b584e9a87bd3a0d055cc7f6cf3513566))
* Align the 3D globe with the 2D map ([#520](https://github.com/eodash/eodash/issues/520)) ([3694c83](https://github.com/eodash/eodash/commit/3694c83aa6adb4d36b80ab018b965f151c340fad))
* auto-open indicator selection modal on initial startup ([#531](https://github.com/eodash/eodash/issues/531)) ([6fecc0a](https://github.com/eodash/eodash/commit/6fecc0ab7440aece1e7f2d20533fb2633b142372))
* configure additional color/icon set kvps ([#523](https://github.com/eodash/eodash/issues/523)) ([1c3e238](https://github.com/eodash/eodash/commit/1c3e2387157a5fb001b03d6b2c1b6c84db62c69c))
* enlarge indicator modal and add sticky close button ([#534](https://github.com/eodash/eodash/issues/534)) ([8d50735](https://github.com/eodash/eodash/commit/8d5073543024515ee9033cd805df5a594f37a067))
* Migrate mosaic layer creation to `@eodash/stac` and integrate Collection rasterform ([#518](https://github.com/eodash/eodash/issues/518)) ([2c245b9](https://github.com/eodash/eodash/commit/2c245b9bc376783753255bab7a170801c9bff320))
* processing date(s) preset ([#516](https://github.com/eodash/eodash/issues/516)) ([6332af6](https://github.com/eodash/eodash/commit/6332af6cdcaca39644d2e0ae169f759a7e6031b8))
* standardized event tracking for user activity analytics in parent apps ([#530](https://github.com/eodash/eodash/issues/530)) ([1893f33](https://github.com/eodash/eodash/commit/1893f33d119498baaaa5eaec5d45025f39c6a6aa))
* **widgets:** replace indicator plus icon with menu-open icon in EodashTools ([#540](https://github.com/eodash/eodash/issues/540)) ([947695a](https://github.com/eodash/eodash/commit/947695ad98cbef8af92de9a33d76bd13944f3f41))


### Bug Fixes

* auto-create empty jsonform for legend-only styles and rasterforms ([#512](https://github.com/eodash/eodash/issues/512)) ([d753bb0](https://github.com/eodash/eodash/commit/d753bb097d99ba7bbc411bef23266af875f30782))
* compact export spec for single GET charts and lazy encode ([#510](https://github.com/eodash/eodash/issues/510)) ([b18c38a](https://github.com/eodash/eodash/commit/b18c38ae8726433bedf5a233de762486e763ee5b))
* deduplicate shared comparison collections in datepicker ([#514](https://github.com/eodash/eodash/issues/514)) ([b73d454](https://github.com/eodash/eodash/commit/b73d454a03610e298ffb2674cd7ed9268a725f0f)), closes [#473](https://github.com/eodash/eodash/issues/473)
* enforce top-down chart panel containment to prevent resize flicker ([#539](https://github.com/eodash/eodash/issues/539)) ([6d2eb68](https://github.com/eodash/eodash/commit/6d2eb68ec07169c90b3e8606d93b78d2687dbd47))
* EodashDatePicker pass new props to eox-timecontrol-picker ([#513](https://github.com/eodash/eodash/issues/513)) ([2bc53b9](https://github.com/eodash/eodash/commit/2bc53b9df3f8630eef3afddfaf10148092a9364c))
* geozarr asset pass projection ([#529](https://github.com/eodash/eodash/issues/529)) ([eb93f66](https://github.com/eodash/eodash/commit/eb93f660b7ceb1a3c4d97cb3ba41451da2744fb4))
* map buttons breakpoints ([#549](https://github.com/eodash/eodash/issues/549)) ([3f77dcb](https://github.com/eodash/eodash/commit/3f77dcb3bd60cd21e5b74f7a47e5ded972460819))
* open parquet mirrors with non matching file:size ([#537](https://github.com/eodash/eodash/issues/537)) ([512dbc0](https://github.com/eodash/eodash/commit/512dbc0d83be9a50c7737c191aa8436b1a290b98))
* poi refresh and tooltip interaction, increase buffer for zoom to pois ([#524](https://github.com/eodash/eodash/issues/524)) ([bdda96e](https://github.com/eodash/eodash/commit/bdda96ef6c9c52594ab9297317b3e5ac77875402))
* test races - expert and lite run in separate specs so they don’t share state ([#528](https://github.com/eodash/eodash/issues/528)) ([cb95596](https://github.com/eodash/eodash/commit/cb9559651b00e8ca43053a9c65d90d5ca844c935))
* vector tile layers locations and tooltips ([#508](https://github.com/eodash/eodash/issues/508)) ([6ab2932](https://github.com/eodash/eodash/commit/6ab2932bccea1b366a05890051e1df31b2c3ffcb))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @eodash/stac bumped from ^0.2.0 to ^0.2.1

## [5.10.0](https://github.com/eodash/eodash/compare/eodash-v5.9.0...eodash-v5.10.0) (2026-10-28)


### Features

* extract possible title from link ([#483](https://github.com/eodash/eodash/issues/483)) ([33a7c27](https://github.com/eodash/eodash/commit/33a7c279a9aa62e61a3274eb1de4af3afdca0a35))
* handling of response.contents for VEGA provided by "Whatever Origin" proxy ([#456](https://github.com/eodash/eodash/issues/456)) ([75e4613](https://github.com/eodash/eodash/commit/75e4613f849d770bd18c18c490289cf6525cb7d6))
* Initialize MCP server, first tools list_widgets, get_widget_details, get_custom_widget_guide, get_eodash_architecture ([#448](https://github.com/eodash/eodash/issues/448)) ([8a50b0c](https://github.com/eodash/eodash/commit/8a50b0c6773b6dcefad0a76cd3864a4822c682c5))
* **ItemCatalog:** configurable result title, subtitle and image ([#480](https://github.com/eodash/eodash/issues/480)) ([43546bb](https://github.com/eodash/eodash/commit/43546bbbb08c74a5fc511718631e01e32ccc8d62))
* mcp add curated examples at find_examples  for vega charts, collection configs, jsonform, process body and others ([#481](https://github.com/eodash/eodash/issues/481)) ([8fcfcaf](https://github.com/eodash/eodash/commit/8fcfcaf23d3f44214f40f998182bb865ca088289))
* mcp add find_examples, validate_catalog_config tools ([#459](https://github.com/eodash/eodash/issues/459)) ([b42732f](https://github.com/eodash/eodash/commit/b42732f2f6e69aa26a12595e677ff7e37997b8f4))
* mcp add generate_map_from_stac tool to expose eodash/stac package via mcp ([#484](https://github.com/eodash/eodash/issues/484)) ([97b04d9](https://github.com/eodash/eodash/commit/97b04d93c274a45c21832ec6c20ff009137a39d4))
* mcp consider security and misuse, adds a docker building and logging ([#488](https://github.com/eodash/eodash/issues/488)) ([e3e70ca](https://github.com/eodash/eodash/commit/e3e70cad52ad367cb999c58df4a75152ab11b671))
* Migrate datepicker to `eox-timecontrol-picker` ([#439](https://github.com/eodash/eodash/issues/439)) ([b79a9a1](https://github.com/eodash/eodash/commit/b79a9a1802867ce92a995f175dcf7f318a4eedee))
* Migrate to Vite 8 and Commander 15 ([#446](https://github.com/eodash/eodash/issues/446)) ([930af5c](https://github.com/eodash/eodash/commit/930af5cec8d5a8c5e1bc71905a65f164ea21df7e))
* **refactor:** read STAC through `@eodash/stac` and move map writes to the actions ([#461](https://github.com/eodash/eodash/issues/461)) ([5d765c7](https://github.com/eodash/eodash/commit/5d765c70201929b521382e5f9dc896937c1e1d1b))
* Render GeoZarr dimensions ([#498](https://github.com/eodash/eodash/issues/498)) ([e880fd7](https://github.com/eodash/eodash/commit/e880fd7aa750ebb66202660e5accf4435a08b5d7))
* **stac:** extract the STAC reader into @eodash/stac ([#449](https://github.com/eodash/eodash/issues/449)) ([6c76240](https://github.com/eodash/eodash/commit/6c762401a4e35131e58d22198b8ce0040e3278db))
* Vector source GeoJSON re-fetch with url_key ([#486](https://github.com/eodash/eodash/issues/486)) ([c20e0bd](https://github.com/eodash/eodash/commit/c20e0bd5461962e8a2351fc787a8c67562753b5f))
* Introduce `layerExtent` in `BuildCtx` & enhance explore template performance  ([#500](https://github.com/eodash/eodash/issues/500)) ([c8936b4](https://github.com/eodash/eodash/commit/c8936b4d9007b126fd6b12aa581fd85401f6f55c))


### Bug Fixes

* chart endless flicker between two sizes due to scroll ([#503](https://github.com/eodash/eodash/issues/503)) ([51a754d](https://github.com/eodash/eodash/commit/51a754d9dab23ffb452e56598f729cdead4d8547))
* click on point or blank space in vega chart does not break anymore([#466](https://github.com/eodash/eodash/issues/466)) ([25259a2](https://github.com/eodash/eodash/commit/25259a2078d3c88882a6f56bba1d96c0b434c9a6))
* docker image generation with runtime config ([#467](https://github.com/eodash/eodash/issues/467)) ([00be46d](https://github.com/eodash/eodash/commit/00be46d9aa84b7497bf6c84f2b1baf04e71cf47f))
* map move race condition on initial load ([#485](https://github.com/eodash/eodash/issues/485)) ([2528caa](https://github.com/eodash/eodash/commit/2528caa1a963541eb38bc38fb458a2bc39db94f6))
* mcp prometheus /metrics, logging sanitation and improvements ([#494](https://github.com/eodash/eodash/issues/494)) ([2717b4e](https://github.com/eodash/eodash/commit/2717b4e90bbc57d33f7a2820ed4728d4013b2595))
* timecontrol display &gt;1 different dates ([#499](https://github.com/eodash/eodash/issues/499)) ([5d744b6](https://github.com/eodash/eodash/commit/5d744b6e98449a234f694780241549e632aabec2))
* timecontrol no reset on slider drag via **collectionId** passed to layers properties and used as key ([#501](https://github.com/eodash/eodash/issues/501)) ([18e2b95](https://github.com/eodash/eodash/commit/18e2b950cca051f268cd073f4ea25b29478f1279))
* token exhaustion and payload bloat in generate_map_from_stac ([#495](https://github.com/eodash/eodash/issues/495)) ([a537a5f](https://github.com/eodash/eodash/commit/a537a5ff6898ee9596f4b4230abe27d5898f1f92))

## [5.9.0](https://github.com/eodash/eodash/compare/eodash-v5.8.0...eodash-v5.9.0) (2026-08-13)


### Features

* geolocation support ([#441](https://github.com/eodash/eodash/issues/441)) ([ba48dda](https://github.com/eodash/eodash/commit/ba48ddaa4bbbe5c571e639676e15a9c0df74031a))
* handling of different tilesets for xyz ([#435](https://github.com/eodash/eodash/issues/435)) ([3a92c56](https://github.com/eodash/eodash/commit/3a92c56bf6035e0fda47fd017a0334c39c29af79))
* improve error communication ([#402](https://github.com/eodash/eodash/issues/402)) ([4abb1f8](https://github.com/eodash/eodash/commit/4abb1f8b5329c5c014719164a49481136e746136))
* Introduce TiTiler upscaling factor ([#430](https://github.com/eodash/eodash/issues/430)) ([43e7ce2](https://github.com/eodash/eodash/commit/43e7ce273c1bfba6b73c5509775ebd81bdeebabd))
* Persist rasterform state ([#418](https://github.com/eodash/eodash/issues/418)) ([ac4bb9c](https://github.com/eodash/eodash/commit/ac4bb9c5099374d4595f289e959a13a32f95c68d))
* Support "item" URL search parameter ([#419](https://github.com/eodash/eodash/issues/419)) ([8ced5be](https://github.com/eodash/eodash/commit/8ced5be65355dfc81c763a4cdf86bbcad2cca931))
* Support EodashStyle & Rasterform `${}` templating ([#424](https://github.com/eodash/eodash/issues/424)) ([26c466e](https://github.com/eodash/eodash/commit/26c466ef3d204c1eeaa8a1b8ea7a58bf1958928c))


### Bug Fixes

* Adapt Item Catalog props and filters based on selected collections  ([#414](https://github.com/eodash/eodash/issues/414)) ([a1a9abe](https://github.com/eodash/eodash/commit/a1a9abec16bd9ee7cb1754182df47c274259500b))
* Explicit item deselect ([#416](https://github.com/eodash/eodash/issues/416)) ([077a1e8](https://github.com/eodash/eodash/commit/077a1e82c6f4d3e78668fd97655516a78f0a87dc))
* Refactor and enhance bands editor ([#426](https://github.com/eodash/eodash/issues/426)) ([08af85a](https://github.com/eodash/eodash/commit/08af85a2883a09dae07bccad3dc4a1d89925d8ab))
* Remove `layerConfig` from base layers and overlays ([#443](https://github.com/eodash/eodash/issues/443)) ([921d8fc](https://github.com/eodash/eodash/commit/921d8fc60f089ccee9e35008d5213183fc948f07))
* remove legacy direct wmts handler for marine copernicus ([#433](https://github.com/eodash/eodash/issues/433)) ([726d018](https://github.com/eodash/eodash/commit/726d018e9b4b39de4a04d380a5f2e67a5a438be1))

## [5.8.0](https://github.com/eodash/eodash/compare/eodash-v5.7.1...eodash-v5.8.0) (2026-07-13)


### Features

* implemented injection of url parameters based on style jsonform config ([#412](https://github.com/eodash/eodash/issues/412)) ([8a470e9](https://github.com/eodash/eodash/commit/8a470e97e41e880a2e90b948426c2fd6152e8cc7))
* Process panel chart height calculation ([#407](https://github.com/eodash/eodash/issues/407)) ([fb56fbc](https://github.com/eodash/eodash/commit/fb56fbc084942b8ab23e1f4fb6312fa7814683fd))
* Refactor rasterform handling, enhance dynamic visualization support ([#405](https://github.com/eodash/eodash/issues/405)) ([d966ea1](https://github.com/eodash/eodash/commit/d966ea1fca9d4e17ea896c4e94a8177cba431740))
* Support TileJSON Raster Layer ([#415](https://github.com/eodash/eodash/issues/415)) ([72b133b](https://github.com/eodash/eodash/commit/72b133b73320db568eba4768b5e9bf6682bf3aed))


### Bug Fixes

* order for burning in fixed ([#413](https://github.com/eodash/eodash/issues/413)) ([0e20fcf](https://github.com/eodash/eodash/commit/0e20fcf36f5c74f432cc4bb5c028ae0723517b4d))
* worked on export logic, fix for vector tiles ([#408](https://github.com/eodash/eodash/issues/408)) ([8c1dc32](https://github.com/eodash/eodash/commit/8c1dc32c6493c255bc1188db72f0cf83203d758d))

## [5.7.1](https://github.com/eodash/eodash/compare/eodash-v5.7.0...eodash-v5.7.1) (2026-07-02)


### Features

* Mosaic endpoint integration & GeoZarr support ([#289](https://github.com/eodash/eodash/issues/289)) ([b090f00](https://github.com/eodash/eodash/commit/b090f00e8b415f816281a39d2959c240e093ce2d))


### Bug Fixes

* Prepare and Update Docs ([#404](https://github.com/eodash/eodash/issues/404)) ([f88989b](https://github.com/eodash/eodash/commit/f88989bf3ab2f8839fecf886e9c213652e310225))

## [5.7.0](https://github.com/eodash/eodash/compare/eodash-v5.6.1...eodash-v5.7.0) (2026-05-21)


### Features

* integrate eox-feedback as a button ([#375](https://github.com/eodash/eodash/issues/375)) ([a9ae221](https://github.com/eodash/eodash/commit/a9ae22186fb7b4fc8498fa9b0899e79e5d56c193))
* Timeline animations  ([#283](https://github.com/eodash/eodash/issues/283)) ([9927593](https://github.com/eodash/eodash/commit/9927593bd2646f3a4a2d2dba1244f9d59548eec3))


### Bug Fixes

* catch errors when saved process run url not available ([#390](https://github.com/eodash/eodash/issues/390)) ([05eb9f0](https://github.com/eodash/eodash/commit/05eb9f047742a8aeb0ade766e2f496fe2a6a20d0))
* handling errors of eoapi/sh statistics apis permitting loading of charts of partial response set - non-failing requests ([#353](https://github.com/eodash/eodash/issues/353)) ([69a4459](https://github.com/eodash/eodash/commit/69a4459e07b39add3cac8cca5b8ee34eacc4781b))
* increase break by 1 pixel to not trigger on normal screen size ([#399](https://github.com/eodash/eodash/issues/399)) ([154e4c7](https://github.com/eodash/eodash/commit/154e4c71cdc77c9115544cea22382fa2d07fa8f8))
* mouse coordinates format E/W/N/S ([#397](https://github.com/eodash/eodash/issues/397)) ([9ad7d7c](https://github.com/eodash/eodash/commit/9ad7d7c39ad7af74e6206dbe97f009934be59541))
* Processing Feature Selection & Duplicate Vector Source Fetches ([#374](https://github.com/eodash/eodash/issues/374)) ([91fa5e1](https://github.com/eodash/eodash/commit/91fa5e14604a15c7f2baf4f712ffad8c1e575219))

## [5.6.1](https://github.com/eodash/eodash/compare/eodash-v5.6.0...eodash-v5.6.1) (2026-03-17)


### Features

* Add generic POST multiQuery support for chart service links ([#343](https://github.com/eodash/eodash/issues/343)) ([fac7c15](https://github.com/eodash/eodash/commit/fac7c15e798cf2fc2cb33c2c9b0659dbe15072ff))


### Bug Fixes

* Feature selection processes for collections with time dimension ([#344](https://github.com/eodash/eodash/issues/344)) ([cdcc99a](https://github.com/eodash/eodash/commit/cdcc99af7744b1330a6d37283bb066db39f1c501))
* layer id matching done properly ([#340](https://github.com/eodash/eodash/issues/340)) ([b45ee4f](https://github.com/eodash/eodash/commit/b45ee4f31f8aad3cb708fb339eeaeae63a964cb5))

## [5.6.0](https://github.com/eodash/eodash/compare/eodash-v5.5.2...eodash-v5.6.0) (2026-03-04)


### Features

* add support for mapbox style document rendering ([#324](https://github.com/eodash/eodash/issues/324)) ([4a51ab6](https://github.com/eodash/eodash/commit/4a51ab601a50bb1218bbda4a6f4602610cc9a03c))
* add support for merging flatgeobufs in case merge_assets is true ([#323](https://github.com/eodash/eodash/issues/323)) ([031986f](https://github.com/eodash/eodash/commit/031986f27a2d644618ce5ad116ac74645caf0f00))
* automatic sharding of s2-maps endpoint; upscaling based tilesize increase ([#326](https://github.com/eodash/eodash/issues/326)) ([cb84baa](https://github.com/eodash/eodash/commit/cb84baa891c992052e47f9e5aa689764310014ad))


### Bug Fixes

* Order of updated layers  ([#335](https://github.com/eodash/eodash/issues/335)) ([7c55e46](https://github.com/eodash/eodash/commit/7c55e46fae5a4dadb81c3f7fb687d796c124a5f1))
* Support compare map tooltip ([#333](https://github.com/eodash/eodash/issues/333)) ([7073ec0](https://github.com/eodash/eodash/commit/7073ec01d4043281be0acd39e7cdfe2bd0f8b00a))
* use WMTSCapabilities source for non-marine WMTS layers ([#334](https://github.com/eodash/eodash/issues/334)) ([719e427](https://github.com/eodash/eodash/commit/719e427a27c84eec14e61241f38c0b1744761d8c))

## [5.5.2](https://github.com/eodash/eodash/compare/eodash-v5.5.1...eodash-v5.5.2) (2026-02-05)


### Bug Fixes

* update eox-timecontrol to 2.1.1 ([#319](https://github.com/eodash/eodash/issues/319)) ([844d5ea](https://github.com/eodash/eodash/commit/844d5ea1e190eed84a4918b53f8e579c58b2abbb))

## [5.5.1](https://github.com/eodash/eodash/compare/eodash-v5.5.0...eodash-v5.5.1) (2026-02-04)


### Bug Fixes

* Fixes mainly chart and process related regressions  ([#315](https://github.com/eodash/eodash/issues/315)) ([#312](https://github.com/eodash/eodash/issues/312)) ([70c6871](https://github.com/eodash/eodash/commit/70c6871930ac0e2d08113e923a860ae41d7de67d))

## [5.5.0](https://github.com/eodash/eodash/compare/eodash-v5.4.0...eodash-v5.5.0) (2026-01-15)


### Features

* Introduce 3D Globe & reverse layers order ([#293](https://github.com/eodash/eodash/issues/293)) ([e3b39ae](https://github.com/eodash/eodash/commit/e3b39aea413b3915b26efcaa4618f06147130b19))
* introduced support for multi-endpoint data aggregation in processing ([77efb58](https://github.com/eodash/eodash/commit/77efb58a25c09d3332878683413562a2ac458a0b))


### Bug Fixes

* bring eodash:merge_assets to item root in parquet mode ([#302](https://github.com/eodash/eodash/issues/302)) ([c075eca](https://github.com/eodash/eodash/commit/c075eca2d2e0c3f09f7373baaacfb64cf4aa212b))

## [5.4.0](https://github.com/eodash/eodash/compare/eodash-v5.3.3...eodash-v5.4.0) (2025-12-15)


### Features

* implemented logic of fetching correct full layer id  ([#290](https://github.com/eodash/eodash/issues/290)) ([b2099c5](https://github.com/eodash/eodash/commit/b2099c5a2939fdd44d358e80581508ff61906827))


### Bug Fixes

* allow to pass search params to geosearch via prop, add tooltip interaction to COG ([#285](https://github.com/eodash/eodash/issues/285)) ([58409ae](https://github.com/eodash/eodash/commit/58409aef6bd7d54a9b934fbb4f9f8fc59caa0820))
* configure runtime config path via env ([#296](https://github.com/eodash/eodash/issues/296)) ([9dd8178](https://github.com/eodash/eodash/commit/9dd8178e2dc4272e31d398aa254bf29c84f58fa6))
* layer visibility ([#295](https://github.com/eodash/eodash/issues/295)) ([7057a22](https://github.com/eodash/eodash/commit/7057a221704e8d1b3fb533d531baf09e447d0174))
* Raw overlay baselayers, possible to spread assets, add style links handling to XYZ/WMTS layers ([#277](https://github.com/eodash/eodash/issues/277)) ([0577ae4](https://github.com/eodash/eodash/commit/0577ae432c8b9d096ff30d382737d3066364e9d0))
* support direct legends on links, fix regression of fallback style without keys ([#288](https://github.com/eodash/eodash/issues/288)) ([e213d2d](https://github.com/eodash/eodash/commit/e213d2d9a5315054e2018ccd39dfa4da372c2812))
* update `EODASH_RUNTIME_CONFIG` env in docker entry ([#297](https://github.com/eodash/eodash/issues/297)) ([1536f9d](https://github.com/eodash/eodash/commit/1536f9df785d227f2d6e7bcc48e55bd0449cf174))

## [5.3.3](https://github.com/eodash/eodash/compare/eodash-v5.3.2...eodash-v5.3.3) (2025-11-26)


### Bug Fixes

* configure templates for docker & format ([#278](https://github.com/eodash/eodash/issues/278)) ([8a9e549](https://github.com/eodash/eodash/commit/8a9e549120bb1b6da5fefaac95adf8ef7941f6c1))
* Passing datetime item ([#273](https://github.com/eodash/eodash/issues/273)) ([e25eb46](https://github.com/eodash/eodash/commit/e25eb460818c9d7848b0e2ee40abcc56a43e2b6a))

## [5.3.2](https://github.com/eodash/eodash/compare/eodash-v5.3.1...eodash-v5.3.2) (2025-11-14)


### Bug Fixes

* updating drawtools to allow vectortile feature selection ([#267](https://github.com/eodash/eodash/issues/267)) ([9dd267e](https://github.com/eodash/eodash/commit/9dd267edb80c701847ea35909b9e0ff0cb08a99b))

## [5.3.1](https://github.com/eodash/eodash/compare/eodash-v5.3.0...eodash-v5.3.1) (2025-11-07)


### Bug Fixes

* regression of timecontrol switch for stac catalogs ([#261](https://github.com/eodash/eodash/issues/261)) ([d428f21](https://github.com/eodash/eodash/commit/d428f21bd0622ff07de7cf06aced2ac5d4525812))

## [5.3.0](https://github.com/eodash/eodash/compare/eodash-v5.2.0...eodash-v5.3.0) (2025-11-04)


### Features

* Add Docker image ([#252](https://github.com/eodash/eodash/issues/252)) ([d49f208](https://github.com/eodash/eodash/commit/d49f208a97abb584c039042bbee1487f0ee77a1d))
* add support for storytelling chart export ([#249](https://github.com/eodash/eodash/issues/249)) ([fe854d3](https://github.com/eodash/eodash/commit/fe854d305577a49278b3a7bbc73e26da49acf33e))
* EOxTimeslider Integration ([#245](https://github.com/eodash/eodash/issues/245)) ([f2c23a3](https://github.com/eodash/eodash/commit/f2c23a35fc718797d798d1422db7f7011b2d5463))
* Explore Template ([#243](https://github.com/eodash/eodash/issues/243)) ([f6a800f](https://github.com/eodash/eodash/commit/f6a800f5c7a2ff7bbd14c78801bc90137ab90c11))
* Introduce Raster JSON form & Bands Editor ([#244](https://github.com/eodash/eodash/issues/244)) ([0a7ffe2](https://github.com/eodash/eodash/commit/0a7ffe23153ca4accb2aca4d448cd49460d668ca))
* Support STAC API & Render Extension ([#226](https://github.com/eodash/eodash/issues/226)) ([92a8aa5](https://github.com/eodash/eodash/commit/92a8aa507ba2f393d1fad4f4aa2e7a7345c2e332))

## [5.2.0](https://github.com/eodash/eodash/compare/eodash-v5.1.0...eodash-v5.2.0) (2025-10-01)


### Features

* add zoom buttons, scale line and cursor coordinates ([#225](https://github.com/eodash/eodash/issues/225)) ([3dbd0e3](https://github.com/eodash/eodash/commit/3dbd0e3ab32bf2efd7b15a38ae99bbfab0ae09e4))
* new handler for geodb feature assets ([#231](https://github.com/eodash/eodash/issues/231)) ([f0f16bf](https://github.com/eodash/eodash/commit/f0f16bfd87a695b8301b69060319a934ad47d6e8))


### Bug Fixes

* downloading of eoxhub process object output type results ([#230](https://github.com/eodash/eodash/issues/230)) ([d60e953](https://github.com/eodash/eodash/commit/d60e9531d1f93c396a3fcd5ba5bee0f74a51bb6e))
* layers update event and format ([#236](https://github.com/eodash/eodash/issues/236)) ([cccca59](https://github.com/eodash/eodash/commit/cccca594ca34d597f2e2ebf75182f3b3b009f96c))
* month was being shown as minutes ([#235](https://github.com/eodash/eodash/issues/235)) ([ce7afb3](https://github.com/eodash/eodash/commit/ce7afb3ae054cbcac414df489ab8da4b73ffed56))
* multiple issues in the ui ([#234](https://github.com/eodash/eodash/issues/234)) ([39d1363](https://github.com/eodash/eodash/commit/39d136366296ce4cb32e0d3f550373a354a72eaa))
* parquetItems read need to be awaited, otherwise function is exited earlier ([#242](https://github.com/eodash/eodash/issues/242)) ([17058ba](https://github.com/eodash/eodash/commit/17058bacdf7e717a3edbc543e669c701872d6b49))
* passing props to buttons to disable, add buttons to expert template ([#241](https://github.com/eodash/eodash/issues/241)) ([2a21a3d](https://github.com/eodash/eodash/commit/2a21a3dac57adac57f185a7360fd64cdfc37d02e))
* Support eox:colorlegend from collection config for process results and add support for flatgeobuf as eoxhub process result ([#227](https://github.com/eodash/eodash/issues/227)) ([96b9b17](https://github.com/eodash/eodash/commit/96b9b178bd52f26c979dc9a100a94dcd01e866cd))
* veda statistics for geoparquet items ([#240](https://github.com/eodash/eodash/issues/240)) ([e62ed4e](https://github.com/eodash/eodash/commit/e62ed4e0c8ca6b573f22c545f2e954aec69f6de9))

## [5.1.0](https://github.com/eodash/eodash/compare/eodash-v5.0.0...eodash-v5.1.0) (2025-08-21)


### Features

* Adding possibility to use POST for process requests ([#204](https://github.com/eodash/eodash/issues/204)) ([b7cad01](https://github.com/eodash/eodash/commit/b7cad0118bf987c82023bca56b9358a7457fe12b))
* Export dashboard templates ([#213](https://github.com/eodash/eodash/issues/213)) ([7045b6b](https://github.com/eodash/eodash/commit/7045b6ba59a5f64c53e0a0a591ee2841dc1a75aa))
* Functional config ([#223](https://github.com/eodash/eodash/issues/223)) ([e552cf4](https://github.com/eodash/eodash/commit/e552cf4a0d58ac54d2bc8c5043c891c9a176a805))
* implementation of multi data requests for multi feature selection ([#208](https://github.com/eodash/eodash/issues/208)) ([29b3262](https://github.com/eodash/eodash/commit/29b3262a2de6719bdd64e982c70b6c70483857fb))
* Integrate SentinelHub & Veda Processing Endpoints ([#182](https://github.com/eodash/eodash/issues/182)) ([05a2e54](https://github.com/eodash/eodash/commit/05a2e54913e3426724b0fdd7da2cf5c7ef101fd3))
* Support multiple output results with different layer types from custom endpoints ([#209](https://github.com/eodash/eodash/issues/209)) ([a4020f6](https://github.com/eodash/eodash/commit/a4020f610d7979b5af56c07793e4f058f2b8bd59))
* support STAC as processing output ([#197](https://github.com/eodash/eodash/issues/197)) ([f63ad5e](https://github.com/eodash/eodash/commit/f63ad5ee0dc1e5e26fa609c4a61ae4ddb003c1e1))
* Support STAC Items in parquet format ([#169](https://github.com/eodash/eodash/issues/169)) ([ff0457e](https://github.com/eodash/eodash/commit/ff0457e362939f1189e2cbed3b586d0ac0a91495))
* Support subcode as indicator value & poi as url search parameter ([#202](https://github.com/eodash/eodash/issues/202)) ([6a11cd6](https://github.com/eodash/eodash/commit/6a11cd66aa3d1239ba27ab0e9eece276ba3f10c1))
* UI updates ([#211](https://github.com/eodash/eodash/issues/211)) ([6cc4330](https://github.com/eodash/eodash/commit/6cc43305bc150100585299f564145d87077e92f7))


### Bug Fixes

* Adopt runtime styles into the shadowRoot ([#224](https://github.com/eodash/eodash/issues/224)) ([aa0afc6](https://github.com/eodash/eodash/commit/aa0afc6371b056d51b8869747a513b5093fec246))
* dev release on release please workflow ([#214](https://github.com/eodash/eodash/issues/214)) ([79881d0](https://github.com/eodash/eodash/commit/79881d0c19e97ef1b6c198492117e50d9c467d26))
* Enable EodashProcess Widget for the compare map ([#212](https://github.com/eodash/eodash/issues/212)) ([fe3d32e](https://github.com/eodash/eodash/commit/fe3d32ed4db198d7a18c1b4f3e50c3a6353416d4))
* Leaking CSS from `eo-dash` to the host application  ([#219](https://github.com/eodash/eodash/issues/219)) ([f546a2c](https://github.com/eodash/eodash/commit/f546a2c86603438a585bf46f577ad831c36a8a2d))
* spacing in datepicker and date selection from chart ([#210](https://github.com/eodash/eodash/issues/210)) ([e51890c](https://github.com/eodash/eodash/commit/e51890c9e2bb881b4754b0a2cd6dbe007f078afd))

## [5.0.0](https://github.com/eodash/eodash/compare/eodash-v5.0.0-rc.3...eodash-v5.0.0) (2025-03-26)


### Miscellaneous Chores

* release 5.0.0 ([91db070](https://github.com/eodash/eodash/commit/91db070fcd4f775b37a33d432fb5780ec100fb7d))

## [5.0.0-rc.3](https://github.com/eodash/eodash/compare/eodash-v5.0.0-rc.2...eodash-v5.0.0-rc.3) (2025-03-25)


### Features

* job saving in localstorage ([#176](https://github.com/eodash/eodash/issues/176)) ([d766602](https://github.com/eodash/eodash/commit/d7666024433bf482342c101c3196311e48fc0b90))
* Widgets updates, Font management, Attributions, and Geodb points styling ([#168](https://github.com/eodash/eodash/issues/168)) ([0f9548f](https://github.com/eodash/eodash/commit/0f9548fba360ffaa373c15c06dc9cb73ba420aaf))


### Bug Fixes

* dev release ([677b2c1](https://github.com/eodash/eodash/commit/677b2c1b712355c6dbba461f75099abdf3295490))
* minor issues loading cog styles ([#164](https://github.com/eodash/eodash/issues/164)) ([3503ae6](https://github.com/eodash/eodash/commit/3503ae60c60452076547fe4851b874bd631fd6e3))

## [5.0.0-rc.2](https://github.com/eodash/eodash/compare/eodash-v5.0.0-rc.1...eodash-v5.0.0-rc.2) (2025-01-22)


### Features

* added support for flatgeobuf vector asset sources ([#156](https://github.com/eodash/eodash/issues/156)) ([46a0efb](https://github.com/eodash/eodash/commit/46a0efb10be56d29615bf27475b01008ead93bc3))
* Configurable map tooltip ([#160](https://github.com/eodash/eodash/issues/160)) ([50a7f4a](https://github.com/eodash/eodash/commit/50a7f4a29c3f866b1d99ec3025abd54b3b5f46a0))
* Download processing results ([#159](https://github.com/eodash/eodash/issues/159)) ([2bcdbf9](https://github.com/eodash/eodash/commit/2bcdbf903fbd18def862d8f97ca8882cf1f1ccfe))
* Introduce collections color palette ([#163](https://github.com/eodash/eodash/issues/163)) ([2ff04e8](https://github.com/eodash/eodash/commit/2ff04e8888e57d52539bbf5324e7df3f0175c393))


### Bug Fixes

* Merge item assets geojsons into one vector layer ([#161](https://github.com/eodash/eodash/issues/161)) ([f2729b1](https://github.com/eodash/eodash/commit/f2729b180f9b3818cc27fbfe2046e455ff87914a))

## [5.0.0-rc.1](https://github.com/eodash/eodash/compare/eodash-v5.0.0-rc...eodash-v5.0.0-rc.1) (2025-01-07)


### Bug Fixes

* ensure exporting updated map layers & projection ([#153](https://github.com/eodash/eodash/issues/153)) ([18456b7](https://github.com/eodash/eodash/commit/18456b742538836860ccc73ad7d47357f5721daa))

## [5.0.0-rc](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.27...eodash-v5.0.0-rc) (2024-12-20)


### Miscellaneous Chores

* release 5.0.0-rc ([#151](https://github.com/eodash/eodash/issues/151)) ([8e7a798](https://github.com/eodash/eodash/commit/8e7a798db9b0bb15addec52c5ae92c4320418fae))

## [5.0.0-alpha.2.27](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.26...eodash-v5.0.0-alpha.2.27) (2024-12-20)


### Features

* Introduce multiple templates ([#145](https://github.com/eodash/eodash/issues/145)) ([9e6aa68](https://github.com/eodash/eodash/commit/9e6aa68d6f21fead0173effcabff68deabe91800))
* Processing widget ([#110](https://github.com/eodash/eodash/issues/110)) ([e4b1b61](https://github.com/eodash/eodash/commit/e4b1b61f55df73346e01cd147c580060d0efa636))

## [5.0.0-alpha.2.26](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.25...eodash-v5.0.0-alpha.2.26) (2024-11-22)


### Bug Fixes

* making sure additional properties are also added to layers created from tiff assets ([#141](https://github.com/eodash/eodash/issues/141)) ([e9a6b37](https://github.com/eodash/eodash/commit/e9a6b376f66c7f2eba5f2cee038a328694954bb0))

## [5.0.0-alpha.2.25](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.24...eodash-v5.0.0-alpha.2.25) (2024-11-12)


### Features

* added extraction of optional wms parameters ([#138](https://github.com/eodash/eodash/issues/138)) ([65fed53](https://github.com/eodash/eodash/commit/65fed53432489db6151f7292ab4c098c82bd9c7b))

## [5.0.0-alpha.2.24](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.23...eodash-v5.0.0-alpha.2.24) (2024-10-11)


### Features

* integration of colorlegend creation from style or stac information ([#134](https://github.com/eodash/eodash/issues/134)) ([357ccb3](https://github.com/eodash/eodash/commit/357ccb38a322f9063fdb3e2eb5a0c75d0742d502))


### Bug Fixes

* docs generation ([#136](https://github.com/eodash/eodash/issues/136)) ([a6cbfd5](https://github.com/eodash/eodash/commit/a6cbfd5a344289965d3abd0f739ef5cb775b0985))

## [5.0.0-alpha.2.23](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.22...eodash-v5.0.0-alpha.2.23) (2024-10-07)


### Bug Fixes

* ".d.ts" file extension ([#132](https://github.com/eodash/eodash/issues/132)) ([0c8d1f2](https://github.com/eodash/eodash/commit/0c8d1f2df56b6564a8ed9a8a9ffe38f6e0e09659))

## [5.0.0-alpha.2.22](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.21...eodash-v5.0.0-alpha.2.22) (2024-10-03)


### Bug Fixes

* Minor fixes including building and exporting types  ([#129](https://github.com/eodash/eodash/issues/129)) ([927229a](https://github.com/eodash/eodash/commit/927229ac63698663fc24105486631bddbce16eca))

## [5.0.0-alpha.2.21](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.20...eodash-v5.0.0-alpha.2.21) (2024-10-02)


### Bug Fixes

* disabled interpolation by default, as in my it falsifies the shown data ([#127](https://github.com/eodash/eodash/issues/127)) ([102323b](https://github.com/eodash/eodash/commit/102323ba002a0cd1a946c46af78e7473310e8bd2))

## [5.0.0-alpha.2.20](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.19...eodash-v5.0.0-alpha.2.20) (2024-09-24)


### Bug Fixes

* Remove shadow root from `eo-dash` ([#98](https://github.com/eodash/eodash/issues/98)) ([0f36495](https://github.com/eodash/eodash/commit/0f36495d67fa89aeefebf4e8f50ee020074dd206))

## [5.0.0-alpha.2.19](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.18...eodash-v5.0.0-alpha.2.19) (2024-09-23)


### Bug Fixes

* issues with map and comparison map race conditions ([#121](https://github.com/eodash/eodash/issues/121)) ([32f7b96](https://github.com/eodash/eodash/commit/32f7b963487f2ec65aee7172053457628b026e3c))
* wmts style parsing from dimensions ([#119](https://github.com/eodash/eodash/issues/119)) ([00a8f6b](https://github.com/eodash/eodash/commit/00a8f6b14dd5e5b9f33e275a414b6acff50d2a98))

## [5.0.0-alpha.2.18](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.17...eodash-v5.0.0-alpha.2.18) (2024-09-16)


### Features

* Review of time selection and showing of legends ([#108](https://github.com/eodash/eodash/issues/108)) ([3fdc68c](https://github.com/eodash/eodash/commit/3fdc68cafa95441f2f9dd9b6a33fa3e84ea5b9a3))


### Bug Fixes

* deleting jsonfrom schema reference from styles ([#113](https://github.com/eodash/eodash/issues/113)) ([ec8aaa7](https://github.com/eodash/eodash/commit/ec8aaa7022d8ee8f10170c0a6354deab349ca933))
* potential fix for incorrect layer updating when loading indicator ([#104](https://github.com/eodash/eodash/issues/104)) ([fb2d5c6](https://github.com/eodash/eodash/commit/fb2d5c6e4200d513e0530f6ad34fed7f98d0c27d))
* potential fix for map sync issues ([#111](https://github.com/eodash/eodash/issues/111)) ([25c2ac7](https://github.com/eodash/eodash/commit/25c2ac70f0ff52f7ce0637764a783311e2d6dee0))

## [5.0.0-alpha.2.17](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.16...eodash-v5.0.0-alpha.2.17) (2024-09-06)


### Bug Fixes

* Base and overlay Layers creation ([#92](https://github.com/eodash/eodash/issues/92)) ([da0dd21](https://github.com/eodash/eodash/commit/da0dd211ebed3debb121dd0e94f91bd6997a04ae))

## [5.0.0-alpha.2.16](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.15...eodash-v5.0.0-alpha.2.16) (2024-08-09)


### Features

* Introduce layer specific datetime ([#88](https://github.com/eodash/eodash/issues/88)) ([00ff8a7](https://github.com/eodash/eodash/commit/00ff8a7139b2da83face8795570709c063ff2f73))
* multiple improvements ([#91](https://github.com/eodash/eodash/issues/91)) ([b7e0de4](https://github.com/eodash/eodash/commit/b7e0de40febe11c16cec91d75fe83689460d2ef4))

## [5.0.0-alpha.2.15](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.14...eodash-v5.0.0-alpha.2.15) (2024-08-02)


### Bug Fixes

* Only render the Layercontrol when there's a map element ([#81](https://github.com/eodash/eodash/pull/81))[1a52734](https://github.com/eodash/eodash/commit/1a5273421970a0825b9f5979996767bffac9740b)


## [5.0.0-alpha.2.14](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.13...eodash-v5.0.0-alpha.2.14) (2024-08-01)


### Features

* Compare indicator functionality ([#75](https://github.com/eodash/eodash/pull/75)) ([dd4115a](https://github.com/eodash/eodash/commit/dd4115a92f2db870d8436b75adde91a2d242e315))


## [5.0.0-alpha.2.13](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.12...eodash-v5.0.0-alpha.2.13) (2024-07-26)


### Bug Fixes

* correctly apply style if no eox-jsonform to be included ([4f48103](https://github.com/eodash/eodash/commit/4f48103294772e35381e46fde933f1fac563bcf8))

## [5.0.0-alpha.2.12](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.11...eodash-v5.0.0-alpha.2.12) (2024-07-25)


### Bug Fixes

* cypress component testing ([#71](https://github.com/eodash/eodash/issues/71)) ([deb3337](https://github.com/eodash/eodash/commit/deb3337cad223ab028fd3a704196956204636a39))

## [5.0.0-alpha.2.11](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.10...eodash-v5.0.0-alpha.2.11) (2024-07-25)


### Bug Fixes

* general updates ([#68](https://github.com/eodash/eodash/issues/68)) ([9373b77](https://github.com/eodash/eodash/commit/9373b772f294d1507487b3ca32cd49cd17b14945))

## [5.0.0-alpha.2.10](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.9...eodash-v5.0.0-alpha.2.10) (2024-07-15)


### Features

* Integrate Layer control ([#55](https://github.com/eodash/eodash/issues/55)) ([16b571a](https://github.com/eodash/eodash/commit/16b571af2e6411ee6434e1cbbf9adc88810f54ad))

## [5.0.0-alpha.2.9](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.8...eodash-v5.0.0-alpha.2.9) (2024-07-15)


### Bug Fixes

* Extend Itemfilter properties ([#58](https://github.com/eodash/eodash/issues/58)) ([187b323](https://github.com/eodash/eodash/commit/187b32334fd8636682cff7a882c6faffd504ddb0))

## [5.0.0-alpha.2.8](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.7...eodash-v5.0.0-alpha.2.8) (2024-07-12)


### Bug Fixes

* commander undefined option from version ([0e4eb73](https://github.com/eodash/eodash/commit/0e4eb7326094268b3a4be99e6ec21ea28ffec381))
* export btn color ([5959434](https://github.com/eodash/eodash/commit/5959434786d6fd4e8f3f25274f7d05355879fe2a))
* get layers in lib mode ([8a06101](https://github.com/eodash/eodash/commit/8a0610160c8284168b9be4cbfc8e2aa295847029))
* panel surface color ([a06907a](https://github.com/eodash/eodash/commit/a06907a31d0070dbc76741c291326bf5611700c5))

## [5.0.0-alpha.2.7](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.6...eodash-v5.0.0-alpha.2.7) (2024-07-08)


### Bug Fixes

* reverting layer order to be provided as eox-maps expects it ([e61aa74](https://github.com/eodash/eodash/commit/e61aa74b214eee28f3b103d2cd3691ff3c046966))

## [5.0.0-alpha.2.6](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.5...eodash-v5.0.0-alpha.2.6) (2024-07-03)


### Features

* Updates to the map widget ([#49](https://github.com/eodash/eodash/issues/49)) ([0304d8b](https://github.com/eodash/eodash/commit/0304d8b9a079ea26018a7aebd9b190eaf4e0740a))

## [5.0.0-alpha.2.5](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.4...eodash-v5.0.0-alpha.2.5) (2024-06-13)


### Features

* add trasition ([790442d](https://github.com/eodash/eodash/commit/790442dca2373ade870226655a3cc3e29e098231))
* change panels layout in functional widgets ([3bfdcca](https://github.com/eodash/eodash/commit/3bfdccac4e0cc20ac14377e1aafcdd8858e5b12c))
* converted stacinfo to functional widget ([e959c90](https://github.com/eodash/eodash/commit/e959c9034d329eb47cd73ddb3cc0effb6c711e46))
* replacing time selection with VCalendar, adding visualization of available datasets and jump to latest function ([f780699](https://github.com/eodash/eodash/commit/f780699c23d345cc79f648c5dd1bd21dadb02bec))


### Bug Fixes

* central loading of initial indicator ([cc43a51](https://github.com/eodash/eodash/commit/cc43a51ca360260527eb09028fb4d8071385bce8))
* EodashCollection types + warning collections with no items in dev ([5c348e2](https://github.com/eodash/eodash/commit/5c348e25cea02fefefaa8b7988bacd3df9275a08))
* Flash of Unstyled Content in Web Component ([#38](https://github.com/eodash/eodash/issues/38)) ([f07c298](https://github.com/eodash/eodash/commit/f07c2980f679106884fbffa59b0fb3bf54d3ef95))
* handling runtime config ([51bc881](https://github.com/eodash/eodash/commit/51bc881705cecf1b3018345b360283b0ffe54059))
* panel heights on mobile ([6b3fc5c](https://github.com/eodash/eodash/commit/6b3fc5c40d3e0883cef562e4f67ada86405f1d0a))
* remove google font fetching ([22e8821](https://github.com/eodash/eodash/commit/22e88215957133c8dcea69560b2d997d0848c586))
* suppress `/config` vite warning ([f829001](https://github.com/eodash/eodash/commit/f829001380913a435468bdf656c36f4d7d12f894))
* update tests ([8397346](https://github.com/eodash/eodash/commit/839734631d00cc4468d718a54c4ce4a555cc63d4))

## [5.0.0-alpha.2.4](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.3...eodash-v5.0.0-alpha.2.4) (2024-06-03)


### Bug Fixes

* Flash of Unstyled Content in Web Component ([#38](https://github.com/eodash/eodash/issues/38)) ([8bb3e63](https://github.com/eodash/eodash/commit/8bb3e6383bfde71c06f6b475e517100e53e06cfe))

## [5.0.0-alpha.2.3](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.2...eodash-v5.0.0-alpha.2.3) (2024-05-23)


### Features

* Introduce Error Alert Banner ([#27](https://github.com/eodash/eodash/issues/27)) ([1bf741f](https://github.com/eodash/eodash/commit/1bf741fbae3404dfa08e04ec762efd38ecb28052))


### Bug Fixes

* Automate Release ([#35](https://github.com/eodash/eodash/issues/35)) ([3ffb091](https://github.com/eodash/eodash/commit/3ffb091d5c3b1fad4c150949120048fac37b1d36))

## [5.0.0-alpha.2.2](https://github.com/eodash/eodash/compare/eodash-v5.0.0-alpha.2.1...eodash-v5.0.0-alpha.2.2) (2024-05-22)


### ⚠ BREAKING CHANGES

* Introducing Eodash Web Component ([#23](https://github.com/eodash/eodash/issues/23))

### Features

* add footerText property to the config ([af7d985](https://github.com/eodash/eodash/commit/af7d9853fc629f9bdc8ef98121d45a0e969a080b))
* Added cli flags for server configurations ([#8](https://github.com/eodash/eodash/issues/8)) ([30afc9c](https://github.com/eodash/eodash/commit/30afc9cc6ad07c0474060a3097b60b77e7f0d688))
* adding additional handling of stac collections in map ([3e8af74](https://github.com/eodash/eodash/commit/3e8af744c8ddcc1a6ec080e42391b0fd3f1c4a83))
* adding core itemfilterwidget; loading of state based on kvp values for indicator, time and position; chore: ran prettier on some of the files ([590f9a7](https://github.com/eodash/eodash/commit/590f9a75dfdf3e7b295131b5d4930e2969ea2ca0))
* adding doc building and deployment to gh-pages for main branch ([796dabe](https://github.com/eodash/eodash/commit/796dabe92b889e15f44debc4afa591006d5bb265))
* adding links to eodash and eox in footer ([dc55306](https://github.com/eodash/eodash/commit/dc55306ea56b4ec6c53d521ba611bc14671b299d))
* Adding SEO metadata configuration ([#15](https://github.com/eodash/eodash/issues/15)) ([ef441fc](https://github.com/eodash/eodash/commit/ef441fc96b01b4e6e3ff764e6de3817593e2356b))
* adding time selection widget to config ([b69efb7](https://github.com/eodash/eodash/commit/b69efb7e64a51444f8d1bd109e15e6cd061c8f4f))
* changing default footer branding ([0e32819](https://github.com/eodash/eodash/commit/0e32819a63a7e23ddf568a90e6659343a6631801))
* Enable splitting the instance entry point ([#12](https://github.com/eodash/eodash/issues/12)) ([f75b585](https://github.com/eodash/eodash/commit/f75b585c5eef91f5e7542279a85bfd6e3233a9b5))
* enable/disable widget sliding from config ([4ffab15](https://github.com/eodash/eodash/commit/4ffab151b7534aff4f95a949a1d64ba7edeab569))
* guide concept ([7fd4a46](https://github.com/eodash/eodash/commit/7fd4a46bbad7142e1a5870537ee875210c5c5106))
* Introduce Component Testing,Types and Linting CI Pipelines ([#2](https://github.com/eodash/eodash/issues/2)) ([34dfe81](https://github.com/eodash/eodash/commit/34dfe81a81d1a8638f91ae019e91b13e0523a5db))
* introduce loading config ([f986234](https://github.com/eodash/eodash/commit/f986234196df36cc8c2cdb90275a35c25a3eba9a))
* introduce release please ([#28](https://github.com/eodash/eodash/issues/28)) ([fa38aec](https://github.com/eodash/eodash/commit/fa38aec92b49a1f87ba482c3728692f72df5fe3a))
* Introducing CLI Config File ([#10](https://github.com/eodash/eodash/issues/10)) ([2b3b67d](https://github.com/eodash/eodash/commit/2b3b67d0264bf611ffb4d3df121b925c298f31e2))
* Introducing Documentation Site ([#14](https://github.com/eodash/eodash/issues/14)) ([133bcb7](https://github.com/eodash/eodash/commit/133bcb7777ea6822c7b4208dde1b8fb727b0b592))
* Introducing Eodash Web Component ([#23](https://github.com/eodash/eodash/issues/23)) ([5f674ad](https://github.com/eodash/eodash/commit/5f674ad7f8377965e420877f8d59d4f21e41ed56))
* Introduction to eodash CLI ([#1](https://github.com/eodash/eodash/issues/1)) ([e1d2596](https://github.com/eodash/eodash/commit/e1d2596aa3974e5dd116e8278b201144e900c8f8))
* Support user defined internal widgets ([#13](https://github.com/eodash/eodash/issues/13)) ([0dca9b3](https://github.com/eodash/eodash/commit/0dca9b3ebd89f2eefea87d84f1c93d67062bccc9))
* vtabs for mobile ([5c68d70](https://github.com/eodash/eodash/commit/5c68d70c1b1034e297271a6ccd128c19b2af1584))


### Bug Fixes

* add ts-expect-error ([e34372f](https://github.com/eodash/eodash/commit/e34372f4c93c0e7e17fbaa891a6ac88ac26be801))
* adding base path to doc build step ([8c86b7c](https://github.com/eodash/eodash/commit/8c86b7c527ad7841881411ddd48ad436cb94b6cf))
* cleanup and fixes ([#9](https://github.com/eodash/eodash/issues/9)) ([b75ad5b](https://github.com/eodash/eodash/commit/b75ad5b88b070d10081de9a3cf0d5e9a5e8dec7f))
* date picker validation ([fffffab](https://github.com/eodash/eodash/commit/fffffabfcb2f39c0f30f4700ed8a7309de34393f))
* EodashDatePicker size ([1659de3](https://github.com/eodash/eodash/commit/1659de335a242fabc2ddc7667f57919f7a0c4b17))
* general fixes ([#24](https://github.com/eodash/eodash/issues/24)) ([d756288](https://github.com/eodash/eodash/commit/d7562885753bf29e30c50412c26381590f397108))
* reference not found on doc build ([66c86c6](https://github.com/eodash/eodash/commit/66c86c6eb503cda9f09f9b98f661361d933d5576))
* Release please ([#29](https://github.com/eodash/eodash/issues/29)) ([7c51eb8](https://github.com/eodash/eodash/commit/7c51eb8dde4044c7edb7648a50d19fcef83bf160))
* Release Please ([#30](https://github.com/eodash/eodash/issues/30)) ([2d1f07d](https://github.com/eodash/eodash/commit/2d1f07d499d3ecc1801adc20678cbe14f31cd906))
* remove border radius from items ([bb8a121](https://github.com/eodash/eodash/commit/bb8a121abb7dfd0431dcc836598a7dad033000dc))
* remove logo from public folder ([1f53d1f](https://github.com/eodash/eodash/commit/1f53d1f1a95e8e1fe420f9c39714c9e300144faa))
* rename internal type widget `props` to `properties` ([6c28e78](https://github.com/eodash/eodash/commit/6c28e785f2eb9eb48bdb29bcc57e9b30e6503229))
* type defs ([1a6532c](https://github.com/eodash/eodash/commit/1a6532caf8721e29f7944c5297792c67f032ae00))
