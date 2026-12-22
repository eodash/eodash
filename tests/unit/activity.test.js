import { describe, expect, test, vi } from "vitest";
import TileLayer from "ol/layer/Tile";
import {
  dispatchEodashActivity,
  enrichChildActivity,
  diffLayerConfigKeys,
} from "@/composables/useActivity";
import { compareIndicator, comparePoi, indicator, poi } from "@/store/states";

describe("application activity dispatcher", () => {
  test("emits eox:activity across a shadow boundary with compare context", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: "open" });
    const target = document.createElement("button");
    root.appendChild(target);
    const activity = vi.fn();
    host.addEventListener("eox:activity", activity);
    const originalEvent = new Event("click");
    try {
      dispatchEodashActivity(
        target,
        "date-change",
        { date: "2026-01-01T00:00:00.000Z" },
        originalEvent,
        "compare",
      );
      expect(activity).toHaveBeenCalledOnce();
      const event = activity.mock.calls[0][0];
      expect(event.bubbles).toBe(true);
      expect(event.composed).toBe(true);
      expect(event.detail).toEqual({
        element: "eo-dash",
        action: "date-change",
        payload: {
          date: "2026-01-01T00:00:00.000Z",
          context: "compare",
        },
        originalEvent,
      });
    } finally {
      host.remove();
    }
  });

  test("does not let caller payload override the compare context", () => {
    const target = new EventTarget();
    const listener = vi.fn();
    target.addEventListener("eox:activity", listener);
    dispatchEodashActivity(
      target,
      "indicator-change",
      { context: "primary" },
      undefined,
      "compare",
    );
    expect(listener.mock.calls[0][0].detail.payload.context).toBe("compare");
  });

  test("attaches active indicator for primary and compare contexts while honoring explicit overrides", () => {
    const target = new EventTarget();
    const listener = vi.fn();
    target.addEventListener("eox:activity", listener);
    indicator.value = "NO2";
    compareIndicator.value = "SO2";
    try {
      dispatchEodashActivity(
        target,
        "date-change",
        { datetime: "2026-01-01T00:00:00.000Z" },
        undefined,
        "primary",
      );
      dispatchEodashActivity(
        target,
        "layer-config-change",
        { layerId: "so2-layer" },
        undefined,
        "compare",
      );
      dispatchEodashActivity(
        target,
        "indicator-change",
        { indicator: null },
        undefined,
        "compare",
      );
      expect(listener.mock.calls[0][0].detail.payload).toEqual({
        datetime: "2026-01-01T00:00:00.000Z",
        indicator: "NO2",
        context: "primary",
      });
      expect(listener.mock.calls[1][0].detail.payload).toEqual({
        layerId: "so2-layer",
        indicator: "SO2",
        context: "compare",
      });
      expect(listener.mock.calls[2][0].detail.payload).toEqual({
        indicator: null,
        context: "compare",
      });
    } finally {
      indicator.value = "";
      compareIndicator.value = "";
    }
  });

  test("enrichChildActivity tags bubbling eox-* events without mutating original payload or clobbering compare context", () => {
    indicator.value = "NO2";
    compareIndicator.value = "SO2";
    try {
      const originalPayload = { href: "https://example.com/stac.json" };
      const childEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-stacinfo",
          action: "click:link",
          payload: originalPayload,
        },
        bubbles: true,
        composed: true,
      });
      enrichChildActivity(childEvent, "compare");
      const firstEnrichedRef = childEvent.detail.payload;
      // Outer primary boundary (e.g. PopUp / App root) must neither overwrite compare nor re-clone
      enrichChildActivity(childEvent, "primary");

      expect(childEvent.detail.payload).toBe(firstEnrichedRef);
      expect(originalPayload).toEqual({
        href: "https://example.com/stac.json",
      });
      expect(childEvent.detail.payload).toEqual({
        href: "https://example.com/stac.json",
        context: "compare",
        indicator: "SO2",
      });

      const dashboardEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eo-dash",
          action: "template-change",
          payload: { template: "expert", context: "primary" },
        },
      });
      enrichChildActivity(dashboardEvent, "compare");
      expect(dashboardEvent.detail.payload).toEqual({
        template: "expert",
        context: "primary",
      });

      indicator.value = "";
      const target = new EventTarget();
      const listener = vi.fn();
      target.addEventListener("eox:activity", listener);
      dispatchEodashActivity(
        target,
        "process-download",
        { indicator: "", source: "download-button" },
        undefined,
        "primary",
      );
      expect(listener.mock.calls[0][0].detail.payload).toEqual({
        source: "download-button",
        context: "primary",
      });
    } finally {
      indicator.value = "";
      compareIndicator.value = "";
    }
  });

  test("enrichChildActivity preserves non-plain child payloads (FormData, Array, OpenLayers Layer)", () => {
    indicator.value = "NO2";
    compareIndicator.value = "SO2";
    try {
      const formData = new FormData();
      formData.append("message", "Great dashboard");
      const feedbackEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-feedback",
          action: "submit",
          payload: formData,
        },
      });
      enrichChildActivity(feedbackEvent, "primary");
      expect(feedbackEvent.detail.payload).toEqual({
        value: formData,
        indicator: "NO2",
        context: "primary",
      });
      expect(feedbackEvent.detail.payload.value.get("message")).toBe(
        "Great dashboard",
      );

      const originalFeatures = [{ id: "feat-1" }];
      const drawEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-drawtools",
          action: "drawupdate",
          payload: originalFeatures,
        },
      });
      enrichChildActivity(drawEvent, "compare");
      expect(Array.isArray(drawEvent.detail.payload)).toBe(true);
      expect(drawEvent.detail.payload).not.toBe(originalFeatures);
      expect("context" in originalFeatures).toBe(false);
      expect(drawEvent.detail.payload[0]).toEqual({ id: "feat-1" });
      expect(drawEvent.detail.payload.context).toBe("compare");
      expect(drawEvent.detail.payload.indicator).toBe("SO2");

      const layer = new TileLayer({
        properties: { id: "no2-tiles", title: "NO2 Density" },
      });
      const layerEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-layercontrol",
          action: "layerchange",
          payload: layer,
        },
      });
      enrichChildActivity(layerEvent, "primary");
      expect(layerEvent.detail.payload).toEqual({
        value: layer,
        id: "no2-tiles",
        title: "NO2 Density",
        indicator: "NO2",
        context: "primary",
      });
      expect(layerEvent.detail.payload.value.get("id")).toBe("no2-tiles");
    } finally {
      indicator.value = "";
      compareIndicator.value = "";
    }
  });

  test("diffLayerConfigKeys identifies only modified form controls against previous values or schema defaults", () => {
    const schemaProps = {
      prediction_hour: { type: "number", default: 1 },
      vminmax: {
        type: "object",
        properties: {
          vmin: { type: "number", default: 0 },
          vmax: { type: "number", default: 1000 },
        },
      },
    };
    const firstEdit = {
      prediction_hour: 2,
      vminmax: { vmin: 0, vmax: 1000 },
    };
    expect(diffLayerConfigKeys(undefined, firstEdit, schemaProps)).toEqual([
      "prediction_hour",
    ]);

    const secondEdit = {
      prediction_hour: 2,
      vminmax: { vmin: 150, vmax: 1000 },
    };
    expect(diffLayerConfigKeys(firstEdit, secondEdit, schemaProps)).toEqual([
      "vminmax",
    ]);

    expect(diffLayerConfigKeys(undefined, { opacity: 0.5 })).toEqual([
      "opacity",
    ]);
  });

  test("attaches active poi for primary and compare contexts while honoring explicit null clears", () => {
    const target = new EventTarget();
    const listener = vi.fn();
    target.addEventListener("eox:activity", listener);
    indicator.value = "NO2";
    compareIndicator.value = "SO2";
    poi.value = "AT1";
    comparePoi.value = "DE2";
    try {
      dispatchEodashActivity(
        target,
        "date-change",
        { datetime: "2026-01-01T00:00:00.000Z" },
        undefined,
        "primary",
      );
      dispatchEodashActivity(
        target,
        "process-execute",
        { processId: "proc-1" },
        undefined,
        "compare",
      );
      dispatchEodashActivity(
        target,
        "poi-change",
        { poi: null },
        undefined,
        "compare",
      );

      expect(listener.mock.calls[0][0].detail.payload).toEqual({
        datetime: "2026-01-01T00:00:00.000Z",
        indicator: "NO2",
        poi: "AT1",
        context: "primary",
      });
      expect(listener.mock.calls[1][0].detail.payload).toEqual({
        processId: "proc-1",
        indicator: "SO2",
        poi: "DE2",
        context: "compare",
      });
      expect(listener.mock.calls[2][0].detail.payload).toEqual({
        indicator: "SO2",
        poi: null,
        context: "compare",
      });

      const childEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-stacinfo",
          action: "click:link",
          payload: { href: "https://example.com/item.json" },
        },
      });
      enrichChildActivity(childEvent, "primary");
      expect(childEvent.detail.payload).toEqual({
        href: "https://example.com/item.json",
        indicator: "NO2",
        poi: "AT1",
        context: "primary",
      });

      const formEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-feedback",
          action: "submit",
          payload: new FormData(),
        },
      });
      enrichChildActivity(formEvent, "compare");
      expect(formEvent.detail.payload).toMatchObject({
        indicator: "SO2",
        poi: "DE2",
        context: "compare",
      });

      const arrayPayload = Object.assign(["a", "b"], { context: "compare" });
      const arrayEvent = new CustomEvent("eox:activity", {
        detail: {
          element: "eox-drawtools",
          action: "draw:update",
          payload: arrayPayload,
        },
      });
      enrichChildActivity(arrayEvent, "primary");
      expect(arrayEvent.detail.payload).toMatchObject({
        indicator: "SO2",
        poi: "DE2",
        context: "compare",
      });
    } finally {
      indicator.value = "";
      compareIndicator.value = "";
      poi.value = "";
      comparePoi.value = "";
    }
  });
});
