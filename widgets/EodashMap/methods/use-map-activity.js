import { onScopeDispose, watch } from "vue";
import { toLonLat, transformExtent } from "ol/proj.js";
import { unByKey } from "ol/Observable.js";
import { listen } from "ol/events.js";
import { useEodashActivity } from "@/composables/useActivity";

/** @type {WeakMap<import("ol/Map").default, (event: Event, action: () => void) => void>} */
const userActions = new WeakMap();

/**
 * Attribute a toolbar zoom without treating ordinary View.animate calls as input.
 * @param {import("ol/Map").default | undefined} map
 * @param {Event} event
 * @param {() => void} action
 */
export function runMapUserAction(map, event, action) {
  const run = map && userActions.get(map);
  if (run) run(event, action);
  else action();
}

/**
 * Observe committed OL gestures, not changes to the shared mapPosition store.
 * Each map owns its input marker even when compare shares the primary View.
 * @param {import("ol/Map").default} map
 * @param {(payload: {x: number, y: number, z: number, bbox: number[]}, event: Event) => void} emit
 * @returns {() => void}
 */
export function observeMapActivity(map, emit) {
  /** @type {{ event: Event, position: number[], accepted: boolean } | undefined} */
  let pending;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let expiry;
  let disposed = false;

  const clear = () => {
    pending = undefined;
    clearTimeout(expiry);
  };
  const position = () => {
    const view = map.getView();
    return [...(view.getCenter() ?? []), view.getResolution() ?? NaN];
  };
  /** @param {import("ol/MapBrowserEvent").default} evt */
  const input = (evt) => {
    const event = evt.originalEvent;
    if (
      evt.type === "keydown" &&
      (!(event instanceof KeyboardEvent) ||
        ![
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "+",
          "-",
          "=",
        ].includes(event.key))
    )
      return;
    // A click, hover or pointerdown alone must not authorize a later flyTo.
    const marker = {
      event,
      position: pending?.position ?? position(),
      accepted: false,
    };
    pending = marker;
    clearTimeout(expiry);
    // OL processes its interactions after dispatching the map browser event.
    queueMicrotask(() => {
      if (disposed || pending !== marker) return;
      const view = map.getView();
      marker.accepted = view.getInteracting() || event.defaultPrevented;
      if (!marker.accepted) clear();
    });
    // Wheel interactions can debounce before starting an animation. Never leave
    // a no-op input armed indefinitely; continuous gestures refresh this bound.
    expiry = setTimeout(() => {
      const view = map.getView();
      if (!view.getInteracting() && !view.getAnimating()) clear();
    }, 250);
  };
  const changed = () => {
    const view = map.getView();
    // Direct setCenter/setZoom, URL restores and nonanimated fits are not input.
    if (!view.getInteracting() && !view.getAnimating()) clear();
  };
  const committed = () => {
    const marker = pending;
    const view = map.getView();
    if (view.getInteracting() || view.getAnimating()) return;
    clear();
    if (
      !marker?.accepted ||
      position().every((v, i) => v === marker.position[i])
    )
      return;
    const center = view.getCenter();
    const size = map.getSize();
    const z = view.getZoom();
    if (!center || !size || z === undefined) return;
    const [x, y] = toLonLat(center, view.getProjection());
    const bbox = transformExtent(
      view.calculateExtent(size),
      view.getProjection(),
      "EPSG:4326",
    );
    if (![x, y, z, ...bbox].every(Number.isFinite)) return;
    emit({ x, y, z, bbox }, marker.event);
  };

  /** @param {Event} event @param {() => void} action */
  const run = (event, action) => {
    clear();
    pending = { event, position: position(), accepted: true };
    action();
    expiry = setTimeout(() => {
      const view = map.getView();
      if (!view.getInteracting() && !view.getAnimating()) clear();
    }, 250);
  };
  userActions.set(map, run);

  let viewKeys = map
    .getView()
    .on(["change:center", "change:resolution"], changed);
  const keys = [
    listen(map, "pointerdrag", (event) =>
      input(/** @type {import("ol/MapBrowserEvent").default} */ (event)),
    ),
    listen(map, "dblclick", (event) =>
      input(/** @type {import("ol/MapBrowserEvent").default} */ (event)),
    ),
    // OL dispatches wheel/keydown MapBrowserEvents, but omits those event names
    // from Map.on's declared union. The public event utility accepts them.
    listen(map, "wheel", (event) =>
      input(/** @type {import("ol/MapBrowserEvent").default} */ (event)),
    ),
    listen(map, "keydown", (event) =>
      input(/** @type {import("ol/MapBrowserEvent").default} */ (event)),
    ),
    map.on("moveend", committed),
    map.on("change:view", () => {
      clear();
      unByKey(viewKeys);
      viewKeys = map
        .getView()
        .on(["change:center", "change:resolution"], changed);
    }),
  ];
  return () => {
    disposed = true;
    if (userActions.get(map) === run) userActions.delete(map);
    clear();
    keys.forEach((key) => unByKey(key));
    unByKey(viewKeys);
  };
}

/**
 * @param {import("vue").Ref<import("@eox/map").EOxMap | null>} element
 * @param {"primary" | "compare"} context
 */
export function useMapActivity(element, context) {
  const emit = useEodashActivity();
  const stop = watch(
    () => element.value?.map,
    (map, _previous, onCleanup) => {
      if (!map) return;
      onCleanup(
        observeMapActivity(map, (payload, event) => {
          emit(
            "map-view-change",
            { ...payload, mapId: element.value?.id },
            event,
            context,
          );
        }),
      );
    },
    { immediate: true, flush: "post" },
  );
  onScopeDispose(stop);
}
