import { afterEach, describe, expect, test, vi } from "vitest";
import Map from "ol/Map.js";
import View from "ol/View.js";
import MapBrowserEvent from "ol/MapBrowserEvent.js";
import { fromLonLat } from "ol/proj.js";
import {
  observeMapActivity,
  runMapUserAction,
} from "^/EodashMap/methods/use-map-activity";

/** @type {(() => void)[]} */
const cleanup = [];

function setup() {
  const target = document.createElement("div");
  target.style.width = "512px";
  target.style.height = "512px";
  document.body.append(target);
  const map = new Map({
    target,
    view: new View({ center: fromLonLat([15, 48]), zoom: 4 }),
  });
  map.setSize([512, 512]);
  map.renderSync();
  const emit = vi.fn();
  const stop = observeMapActivity(map, emit);
  cleanup.push(() => {
    stop();
    map.dispose();
    target.remove();
  });
  return { map, emit, stop };
}

afterEach(() => {
  cleanup.splice(0).forEach((dispose) => dispose());
});

/** @param {Map} map @param {string} type @param {Event} event */
const input = (map, type, event) =>
  map.dispatchEvent(new MapBrowserEvent(type, map, event));

// Real OL Views exercise interaction hints and projected output, rather than
// attributing activity to reactive store writes or a high-frequency change event.
describe("map activity ownership", () => {
  test("keeps initialization, direct changes and fits silent", async () => {
    const { map, emit } = setup();
    map.getView().setCenter(fromLonLat([20, 50]));
    map.getView().fit([0, 0, 1000, 1000]);
    map.dispatchEvent("moveend");
    map.getView().animate({ center: [100, 100], duration: 10 });
    await new Promise((resolve) => setTimeout(resolve, 60));
    map.dispatchEvent("moveend");
    expect(emit).not.toHaveBeenCalled();
  });

  test("emits one committed drag with lonlat center, zoom and bbox", async () => {
    const { map, emit } = setup();
    const event = new PointerEvent("pointermove");
    input(map, "pointerdrag", event);
    map.getView().beginInteraction();
    map.getView().setCenter(fromLonLat([20, 50]));
    await Promise.resolve();
    map.dispatchEvent("moveend");
    expect(emit).not.toHaveBeenCalled();
    map.getView().setCenter(fromLonLat([21, 51]));
    map.getView().endInteraction(0);
    map.dispatchEvent("moveend");
    map.dispatchEvent("moveend");
    expect(emit).toHaveBeenCalledTimes(1);
    const [payload, originalEvent] = emit.mock.calls[0];
    expect(payload.x).toBeCloseTo(21);
    expect(payload.y).toBeCloseTo(51);
    expect(payload.z).toBeCloseTo(4);
    expect(payload.bbox).toHaveLength(4);
    expect(payload.bbox[0]).toBeLessThan(21);
    expect(payload.bbox[2]).toBeGreaterThan(21);
    expect(originalEvent).toBe(event);
  });

  test.each(["wheel", "keydown"])(
    "tracks accepted %s input through the animation",
    async (type) => {
      const { map, emit } = setup();
      const event =
        type === "wheel"
          ? new WheelEvent("wheel", { deltaY: -120, cancelable: true })
          : new KeyboardEvent("keydown", { key: "+", cancelable: true });
      // Exercise the real interaction, including deferred wheel animation.
      const target =
        type === "wheel" ? map.getViewport() : map.getTargetElement();
      target.dispatchEvent(event);
      await new Promise((resolve) => setTimeout(resolve, 500));
      expect(event.defaultPrevented).toBe(true);
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit.mock.calls[0][0].z).toBeGreaterThan(4);
    },
  );

  test("does not attribute ignored keys or an expired wheel to a later fly", async () => {
    const { map, emit } = setup();
    input(map, "keydown", new KeyboardEvent("keydown", { key: "a" }));
    input(map, "wheel", new WheelEvent("wheel", { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    map.getView().animate({ zoom: 5, duration: 10 });
    await new Promise((resolve) => setTimeout(resolve, 80));
    map.dispatchEvent("moveend");
    expect(emit).not.toHaveBeenCalled();
  });

  test("ignores a programmatic fit immediately after a click or interrupted wheel", async () => {
    const { map, emit } = setup();
    input(map, "click", new PointerEvent("click"));
    map.getView().fit([0, 0, 1000, 1000], { duration: 10 });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(emit).not.toHaveBeenCalled();
    map
      .getViewport()
      .dispatchEvent(
        new WheelEvent("wheel", { deltaY: -120, cancelable: true }),
      );
    await Promise.resolve();
    map.getView().fit([500000, 0, 600000, 100000]);
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(emit).not.toHaveBeenCalled();
  });

  test("attributes toolbar zoom once, but not direct animations", async () => {
    const { map, emit } = setup();
    runMapUserAction(map, new MouseEvent("click"), () => {
      map.getView().animate({ zoom: 5, duration: 10 });
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(emit).toHaveBeenCalledTimes(1);
    map.getView().animate({ zoom: 6, duration: 10 });
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(emit).toHaveBeenCalledTimes(1);
  });

  test("does not duplicate a shared view commit on the other map", async () => {
    const primary = setup();
    const compare = setup();
    compare.map.setView(primary.map.getView());
    input(compare.map, "pointerdrag", new PointerEvent("pointermove"));
    const view = compare.map.getView();
    view.beginInteraction();
    view.setCenter(fromLonLat([30, 60]));
    await Promise.resolve();
    view.endInteraction(0);
    primary.map.dispatchEvent("moveend");
    compare.map.dispatchEvent("moveend");
    expect(primary.emit).not.toHaveBeenCalled();
    expect(compare.emit).toHaveBeenCalledTimes(1);
  });

  test("releases subscriptions and pending input on teardown and view replacement", async () => {
    const { map, emit, stop } = setup();
    input(map, "wheel", new WheelEvent("wheel", { cancelable: true }));
    map.setView(new View({ center: [0, 0], zoom: 2 }));
    map.dispatchEvent("moveend");
    stop();
    map.getView().setZoom(3);
    map.dispatchEvent("moveend");
    await Promise.resolve();
    expect(emit).not.toHaveBeenCalled();
  });
});
