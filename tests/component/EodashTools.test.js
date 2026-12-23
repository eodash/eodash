import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  mdiFormatListBulleted,
  mdiPlusCircleOutline,
  mdiViewDashboard,
} from "@mdi/js";
import EodashTools from "^/EodashTools.vue";
import { hasAutoOpened } from "@/utils/states";
import { indicator } from "@/store/states";
import { mountComponent } from "../support/mount";

vi.mock("^/EodashItemFilter.vue", () => ({
  default: {
    name: "EodashItemFilterStub",
    inheritAttrs: false,
    props: { filtersTitle: { type: String, default: "" } },
    emits: ["select"],
    template: `<div class="item-filter-stub">
      <span>{{ filtersTitle }}</span>
      <button class="do-select" @click="$emit('select', {})">choose item</button>
    </div>`,
  },
}));

/**
 * The `d` attributes of every rendered v-icon SVG path.
 * @returns {(string | null)[]} One entry per rendered icon.
 */
const iconPaths = () =>
  [...document.querySelectorAll(".v-icon svg path")].map((p) =>
    p.getAttribute("d"),
  );

describe("EodashTools", () => {
  let originalUrl = "";

  // v-dialog teleports its content to `body > .v-overlay-container`
  beforeEach(() => {
    originalUrl = window.location.href;
    history.replaceState(null, "", window.location.pathname);
    hasAutoOpened.value = false;
    indicator.value = "";
    document
      .querySelectorAll("body > .v-overlay-container")
      .forEach((el) => el.remove());
  });

  afterEach(() => {
    hasAutoOpened.value = false;
    indicator.value = "";
    history.replaceState(null, "", originalUrl);
  });

  test("renders the indicators button and the layout switcher by default", async () => {
    const { screen } = await mountComponent(EodashTools);

    await expect.element(screen.getByText("Select indicator")).toBeVisible();
    await expect.poll(() => iconPaths()).toContain(mdiViewDashboard);
    await expect.poll(() => iconPaths()).toContain(mdiFormatListBulleted);
    await expect.poll(() => iconPaths()).not.toContain(mdiPlusCircleOutline);
  });

  test("displays the active indicator name and Change indicator tooltip once selected", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
      initialState: {
        stac: {
          selectedStac: { id: "N1_NO2_monthly", title: "Nitrogen Dioxide" },
        },
      },
    });

    const btn = screen.getByTestId("indicator-selector-btn");
    await expect.element(btn).toBeVisible();
    await expect.element(btn).toHaveTextContent("Nitrogen Dioxide");
    await expect.poll(() => iconPaths()).toContain(mdiFormatListBulleted);

    await btn.hover();
    await expect
      .element(screen.getByText("Nitrogen Dioxide — Change indicator"))
      .toBeVisible();
  });

  test("truncates long indicator titles without horizontal overflow", async () => {
    const longTitle =
      "Transport Infrastructure Predictive Maintenance Monthly Indicator";
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
      initialState: {
        stac: {
          selectedStac: { id: "long_indicator", title: longTitle },
        },
      },
    });

    const btn = screen.getByTestId("indicator-selector-btn");
    await expect.element(btn).toBeVisible();

    const row = /** @type {HTMLElement} */ (
      document.querySelector('[data-testid="indicator-selector-btn"]')
        ?.parentElement
    );
    row.style.width = "260px";

    await expect.poll(() => row.scrollWidth <= row.clientWidth).toBe(true);

    const content = /** @type {HTMLElement} */ (
      document.querySelector(".indicator-selector-btn .v-btn__content")
    );
    expect(content.scrollWidth).toBeGreaterThan(content.clientWidth);

    await btn.hover();
    await expect
      .element(screen.getByText(`${longTitle} — Change indicator`))
      .toBeVisible();
  });

  test("displays the compare indicator name when enableCompare is true", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: {
        autoOpenModal: false,
        indicatorBtnText: "Select second indicator",
        itemFilterConfig: { enableCompare: true },
      },
      initialState: {
        stac: {
          selectedStac: { id: "N1_NO2_monthly", title: "Nitrogen Dioxide" },
          selectedCompareStac: { id: "E10a_rice", title: "Rice Yield" },
        },
      },
    });

    const btn = screen.getByTestId("indicator-selector-btn");
    await expect.element(btn).toHaveTextContent("Rice Yield");
    await expect.poll(() => iconPaths()).toContain(mdiFormatListBulleted);
  });

  test("renders a custom indicator button text", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { indicatorBtnText: "Pick a dataset" },
    });

    await expect.element(screen.getByText("Pick a dataset")).toBeVisible();
  });

  test("hides the indicators button when showIndicatorsBtn is false", async () => {
    await mountComponent(EodashTools, { props: { showIndicatorsBtn: false } });

    await expect
      .poll(() => document.body.textContent)
      .not.toContain("Select indicator");
  });

  test("hides the layout switcher when showLayoutSwitcher is false", async () => {
    await mountComponent(EodashTools, { props: { showLayoutSwitcher: false } });

    await expect.poll(() => iconPaths()).not.toContain(mdiViewDashboard);
  });

  test("opens the item filter when the indicators button is clicked", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
    });

    await screen.getByText("Select indicator").click();

    await expect.element(screen.getByText("choose item")).toBeVisible();
  });

  test("closes the dialog once an item is selected in the filter", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
    });
    await screen.getByText("Select indicator").click();

    const chooseItem = screen.getByText("choose item");
    await expect.element(chooseItem).toBeVisible();

    await chooseItem.click();

    await expect.element(chooseItem).not.toBeVisible();
  });

  test("forwards itemFilterConfig to the embedded filter", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: {
        autoOpenModal: false,
        itemFilterConfig: { filtersTitle: "Datasets" },
      },
    });

    await screen.getByText("Select indicator").click();

    await expect.element(screen.getByText("Datasets")).toBeVisible();
  });

  test("opens the indicator popup at ~90% desktop dimensions", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
    });

    await screen.getByText("Select indicator").click();
    await expect.element(screen.getByText("choose item")).toBeVisible();

    await expect
      .poll(() => {
        const overlayContent = document.querySelector(
          "body > .v-overlay-container .v-overlay--active .v-overlay__content",
        );
        return overlayContent?.getBoundingClientRect().width ?? 0;
      })
      .toBeCloseTo(window.innerWidth * 0.9, -1);

    const overlayContent = document.querySelector(
      "body > .v-overlay-container .v-overlay--active .v-overlay__content",
    );
    const rect = overlayContent.getBoundingClientRect();
    expect(rect.height).toBeCloseTo(window.innerHeight * 0.9, -1);
  });

  test("auto-opens on fresh startup when no indicator is selected", async () => {
    const { screen } = await mountComponent(EodashTools);

    await expect.element(screen.getByText("choose item")).toBeVisible();
    expect(hasAutoOpened.value).toBe(true);
  });

  test("does not auto-open when autoOpenModal is false", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { autoOpenModal: false },
    });

    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not auto-open when ?indicator is in the URL", async () => {
    history.replaceState(
      null,
      "",
      `${window.location.pathname}?indicator=N1_NO2_monthly`,
    );
    const { screen } = await mountComponent(EodashTools);

    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not auto-open when ?poi is in the URL", async () => {
    history.replaceState(null, "", `${window.location.pathname}?poi=AT1`);
    const { screen } = await mountComponent(EodashTools);

    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not auto-open when an indicator is already selected in state or store", async () => {
    indicator.value = "N1_NO2_monthly";
    const { screen } = await mountComponent(EodashTools);
    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();

    hasAutoOpened.value = false;
    indicator.value = "";
    const { screen: screenWithStore } = await mountComponent(EodashTools, {
      initialState: { stac: { selectedStac: { id: "N1_NO2_monthly" } } },
    });
    await expect
      .element(screenWithStore.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not auto-open for compare EodashTools (enableCompare: true)", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { itemFilterConfig: { enableCompare: true } },
    });

    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not auto-open when showIndicatorsBtn is false", async () => {
    const { screen } = await mountComponent(EodashTools, {
      props: { showIndicatorsBtn: false },
    });

    await expect
      .element(screen.getByText("choose item"))
      .not.toBeInTheDocument();
  });

  test("does not re-open on template switch after closing/selecting", async () => {
    const { screen } = await mountComponent(EodashTools);
    const chooseItem = screen.getByText("choose item");
    await expect.element(chooseItem).toBeVisible();

    await chooseItem.click();
    await expect.element(chooseItem).not.toBeVisible();

    // Clear the first mount's teleported overlay before simulating template switch
    document
      .querySelectorAll("body > .v-overlay-container")
      .forEach((el) => el.remove());

    // Simulate switching templates: a new EodashTools instance mounts in the same session
    const { screen: switchedScreen } = await mountComponent(EodashTools);
    await expect
      .element(switchedScreen.getByText("choose item"))
      .not.toBeInTheDocument();
  });
});
