import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { serveByPath, stacCollection } from "../../support/fixtures";
import { bootTemplate, TIMEOUT } from "../../support/template";

const axiosMock = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/plugins/axios", () => ({ default: axiosMock, axios: axiosMock }));

const ENDPOINT = "https://stac.test/catalog.json";
const INDICATOR_TITLE = "Europe";

/** @type {Record<string, any>} */
const routes = {
  "/defaults/colormaps.json": {},
  "/defaults/tmsRegistry.json": {},
  "/catalog.json": {
    type: "Catalog",
    stac_version: "1.0.0",
    id: "catalog",
    description: "map buttons fixture",
    // The item filter lists child links by their `title`.
    links: [
      {
        rel: "child",
        href: "./europe/collection.json",
        id: "europe",
        title: INDICATOR_TITLE,
      },
    ],
  },
  "/europe/collection.json": stacCollection({
    id: "europe",
    title: INDICATOR_TITLE,
  }),
};

// The panels switch layout through eox-layout container queries, the buttons
// through the window width; both have to agree at every width.
const WIDTHS = [1440, 1920, 1940, 2560];

describe("expert template - map buttons", () => {
  /** @type {Awaited<ReturnType<typeof bootTemplate>>} */
  let ctx;

  /** Labels of the map buttons whose center is covered by another element. */
  const coveredButtons = () =>
    [...ctx.container.querySelectorAll(".map-buttons button")]
      .filter((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, y + height / 2);
        return !button.contains(hit);
      })
      .map((button) => button.textContent?.trim());

  beforeAll(async () => {
    serveByPath(axiosMock, routes);
    ctx = await bootTemplate({ endpoint: ENDPOINT });
    await userEvent.click(page.getByText(INDICATOR_TITLE, { exact: true }));
    // The Information panel shares the buttons' rows on the right side.
    await vi.waitFor(
      () => {
        if (!ctx.query("eox-stacinfo") || !ctx.query(".map-buttons button")) {
          throw new Error("panel or map buttons not rendered");
        }
      },
      { timeout: TIMEOUT },
    );
  });

  afterAll(async () => {
    ctx?.app.unmount();
    await page.viewport(1440, 900);
  });

  test.each(WIDTHS)("no button is covered at %ipx", async (width) => {
    await page.viewport(width, 900);
    await expect.poll(() => window.innerWidth).toBe(width);
    // One frame for the resize event and the re-render it triggers.
    await new Promise(requestAnimationFrame);

    expect(coveredButtons()).toEqual([]);
  });
});
