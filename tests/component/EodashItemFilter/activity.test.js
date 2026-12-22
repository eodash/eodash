import { describe, expect, test, vi } from "vitest";
import EodashItemFilter from "^/EodashItemFilter.vue";
import { compareIndicator, comparePoi, indicator, poi } from "@/store/states";
import { mountAsyncComponent } from "../../support/mount";

vi.mock("@eox/itemfilter", () => ({}));

describe("EodashItemFilter activity wiring", () => {
  test.each([
    [false, "primary", "IND_PRIMARY"],
    [true, "compare", "IND_COMPARE"],
  ])(
    "wires collection id indicator selection and bubbling child eox-itemfilter enrichment (compare=%s)",
    async (enableCompare, expectedContext, expectedActiveIndicator) => {
      indicator.value = "IND_PRIMARY";
      compareIndicator.value = "IND_COMPARE";
      poi.value = "POI_PRIMARY";
      comparePoi.value = "POI_COMPARE";
      try {
        await mountAsyncComponent(EodashItemFilter, {
          props: { enableCompare },
        });
        const element = document.querySelector("eox-itemfilter");
        if (!element) throw new Error("Missing itemfilter");
        const activity = vi.fn();
        element.parentElement?.addEventListener("eox:activity", activity);

        element.dispatchEvent(
          new CustomEvent("eox:activity", {
            bubbles: true,
            detail: {
              element: "eox-itemfilter",
              action: "search",
              payload: { query: "air", resultsCount: 2 },
            },
          }),
        );
        expect(activity.mock.calls[0][0].detail.payload).toEqual({
          query: "air",
          resultsCount: 2,
          context: expectedContext,
          indicator: expectedActiveIndicator,
          poi: enableCompare ? "POI_COMPARE" : "POI_PRIMARY",
        });

        element.dispatchEvent(
          Object.assign(
            new CustomEvent("select", {
              detail: {
                id: "NO2",
                href: "collection-no2",
                title: "Nitrogen Dioxide",
              },
            }),
            { isUser: true },
          ),
        );
        expect(activity.mock.calls[1][0].detail.payload).toMatchObject({
          id: "NO2",
          indicator: "NO2",
          poi: null,
          context: expectedContext,
        });
      } finally {
        indicator.value = "";
        compareIndicator.value = "";
        poi.value = "";
        comparePoi.value = "";
      }
    },
  );
});
