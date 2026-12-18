import { describe, expect, test } from "vitest";
import {
  bboxToCenterZoom,
  bboxToViewExtent,
  sanitizeBbox,
} from "../src/helpers/bbox.js";

describe("bboxToCenterZoom", () => {
  test("centers on the midpoint of a bbox within range", () => {
    expect(bboxToCenterZoom([10, -10, 20, 10])).toEqual({
      center: [15, 0],
      zoom: 5,
    });
  });

  test("centers a bbox crossing the antimeridian on the far side", () => {
    expect(bboxToCenterZoom([170, -10, -170, 10])).toEqual({
      center: [-180, 0],
      zoom: 5,
    });
  });

  test("centers an uneven crossing bbox on its true middle", () => {
    expect(bboxToCenterZoom([170, -10, -160, 10])).toEqual({
      center: [-175, 0],
      zoom: 5,
    });
  });

  test("takes the zoom from longitude when the bbox is wide and short", () => {
    expect(bboxToCenterZoom([-160, -2, 160, 2]).zoom).toBe(1);
  });

  test("takes the zoom from latitude when the bbox is tall and narrow", () => {
    expect(bboxToCenterZoom([-2, -60, 2, 60]).zoom).toBe(2);
  });

  test("caps the zoom of a bbox with no area", () => {
    expect(bboxToCenterZoom([5, 5, 5, 5])).toEqual({
      center: [5, 5],
      zoom: 20,
    });
  });
});

describe("bboxToViewExtent", () => {
  const AREA = [-100, -100, 100, 100];
  // lon/lat as view units, except that the south pole has no position, the way
  // a north polar view treats it
  /** @param {number[]} extent */
  const transformExtent = (extent) =>
    extent[1] === -90 ? [NaN, NaN, NaN, NaN] : extent;
  /** @param {number[]} bbox @param {number[]} [area] */
  const toView = (bbox, area = AREA) =>
    bboxToViewExtent(bbox, "EPSG:5041", transformExtent, area);

  test("leaves a bbox within the projection's extent alone", () => {
    expect(toView([-10, -10, 10, 10])).toEqual([-10, -10, 10, 10]);
  });

  test("clips a bbox reaching beyond the projection's extent", () => {
    expect(toView([50, -10, 170, 10])).toEqual([50, -10, 100, 10]);
  });

  test("keeps a point", () => {
    expect(toView([5, 5, 5, 5])).toEqual([5, 5, 5, 5]);
  });

  test("falls back to the projection's extent for a bbox outside of it", () => {
    expect(toView([120, 20, 170, 30])).toEqual(AREA);
  });

  test("falls back to the projection's extent for a bbox the view cannot show", () => {
    expect(toView([-180, -90, 180, 90])).toEqual(AREA);
  });

  test("falls back to the world without a projection extent", () => {
    expect(
      bboxToViewExtent([-180, -90, 180, 90], "EPSG:5041", transformExtent),
    ).toEqual([-180, -85, 180, 85]);
  });
});

describe("sanitizeBbox", () => {
  test("leaves a bbox within range alone", () => {
    expect(sanitizeBbox([10, -10, 20, 10])).toEqual([10, -10, 20, 10]);
  });

  test("leaves a bbox crossing the antimeridian alone", () => {
    // why bboxToCenterZoom resolves the wrap itself: nothing upstream does
    expect(sanitizeBbox([170, -10, -170, 10])).toEqual([170, -10, -170, 10]);
  });

  test("clamps coordinates beyond the world", () => {
    // the modulo alone returns -200/200 here; only the clamps bring it in range
    expect(sanitizeBbox([-200, -100, 200, 100])).toEqual([-180, -90, 180, 90]);
  });

  test("leaves the world bbox alone", () => {
    expect(sanitizeBbox([-180, -90, 180, 90])).toEqual([-180, -90, 180, 90]);
  });

  test("falls back to an empty bbox when the input is not four numbers", () => {
    expect(sanitizeBbox([1, 2, 3])).toEqual([0, 0, 0, 0]);
    expect(sanitizeBbox([])).toEqual([0, 0, 0, 0]);
  });
});
