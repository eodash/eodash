import { describe, expect, test, vi } from "vitest";
import { defineComponent, h, shallowRef } from "vue";
import Feature from "ol/Feature.js";
import MapBrowserEvent from "ol/MapBrowserEvent.js";
import { EOxMap } from "@eox/map";
import { useRenderOnFeatureClick } from "^/EodashItemCatalog/methods/map";
import { useSelectionActivity } from "@/composables/useSelectionActivity";
import { mountComponent } from "../support/mount";

describe("item selection through the map entry point", () => {
  test("forwards native click provenance and suppresses only its corresponding map activity", async () => {
    const mapElement = new EOxMap();
    const parent = document.createElement("div");
    parent.append(mapElement);
    const activity = vi.fn();
    parent.addEventListener("eox:activity", activity);
    const item = { id: "item-a", collection: "collection-a" };
    const Component = defineComponent({
      setup() {
        const { select } = useSelectionActivity("item-change", () => "primary");
        useRenderOnFeatureClick(
          shallowRef({ results: [item] }),
          shallowRef(mapElement),
          (event) => select(event, event.detail),
        );
        return () => h("div", { class: "item-map-owner" });
      },
    });
    await mountComponent(Component);
    const owner = document.querySelector(".item-map-owner");
    const translated = vi.fn();
    owner?.addEventListener("eox:activity", translated);
    const nativeEvent = new PointerEvent("click", { bubbles: true });
    const originalEvent = new MapBrowserEvent(
      "click",
      mapElement.map,
      nativeEvent,
    );
    const feature = new Feature();
    feature.setId("item-a");
    /** @param {string} action @param {unknown} source */
    const emitActivity = (action, source) =>
      mapElement.dispatchEvent(
        new CustomEvent("eox:activity", {
          bubbles: true,
          detail: { action, originalEvent: source },
        }),
      );
    mapElement.dispatchEvent(
      Object.assign(
        new CustomEvent("select", {
          detail: { id: "stac-items-click", originalEvent, feature },
        }),
        { isUser: true },
      ),
    );
    expect(translated).toHaveBeenCalledOnce();
    expect(translated.mock.calls[0][0].detail.originalEvent).toBe(nativeEvent);
    emitActivity("filter", originalEvent);
    emitActivity("select", new Event("unrelated"));
    expect(activity).toHaveBeenCalledTimes(2);
    emitActivity("select", originalEvent);
    expect(activity).toHaveBeenCalledTimes(2);
    emitActivity("select", originalEvent);
    expect(activity).toHaveBeenCalledTimes(3);

    mapElement.dispatchEvent(
      Object.assign(
        new CustomEvent("select", {
          detail: { id: "stac-items-click", originalEvent, feature },
        }),
        { isUser: false },
      ),
    );
    expect(translated).toHaveBeenCalledOnce();
    emitActivity("select", originalEvent);
    expect(activity).toHaveBeenCalledTimes(4);
    mapElement.dispatchEvent(
      new CustomEvent("select", {
        detail: { id: "stac-items-click", originalEvent, feature },
      }),
    );
    expect(translated).toHaveBeenCalledOnce();
    emitActivity("select", originalEvent);
    expect(activity).toHaveBeenCalledTimes(5);
  });
});
