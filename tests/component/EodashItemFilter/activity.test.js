import { describe, expect, test, vi } from "vitest";
import EodashItemFilter from "^/EodashItemFilter.vue";
import { compareIndicator, indicator } from "@/store/states";
import { mockEodash, mountAsyncComponent } from "../../support/mount";

vi.mock("@eox/itemfilter", () => ({}));

describe("EodashItemFilter activity wiring", () => {
  test.each([
    [false, "primary", "IND_PRIMARY"],
    [true, "compare", "IND_COMPARE"],
  ])(
    "wires useSubCode indicator selection and bubbling child eox-itemfilter enrichment (compare=%s)",
    async (enableCompare, expectedContext, expectedActiveIndicator) => {
      indicator.value = "IND_PRIMARY";
      compareIndicator.value = "IND_COMPARE";
      try {
        const eodash = mockEodash();
        eodash.options = { ...eodash.options, useSubCode: true };
        await mountAsyncComponent(EodashItemFilter, {
          props: { enableCompare },
          eodash,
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
        });

        element.dispatchEvent(
          Object.assign(
            new CustomEvent("select", {
              detail: {
                id: "collection-uuid",
                subcode: "N1_SUB",
                href: "collection-n1",
                title: "Nitrogen",
              },
            }),
            { isUser: true },
          ),
        );
        expect(activity.mock.calls[1][0].detail.payload).toMatchObject({
          id: "collection-uuid",
          indicator: "N1_SUB",
          context: expectedContext,
        });
      } finally {
        indicator.value = "";
        compareIndicator.value = "";
      }
    },
  );
});
