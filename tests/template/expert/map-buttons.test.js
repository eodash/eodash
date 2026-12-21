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
// through the window width; 1920 and 1940 fall where the two used to disagree.
const WIDTHS = [1440, 1920, 1940, 2560];

describe("expert template - map buttons", () => {
  /** @type {Awaited<ReturnType<typeof bootTemplate>>} */
  let ctx;

  // Panels draw on top of the map buttons anywhere inside their layout slot. The
  // slot is used rather than a hit test, because a panel's visible box is only as
  // tall as the content it managed to load.
  /** Map buttons overlapping a panel slot, each with the panel it overlaps. */
  const coveredButtons = () => {
    const panels = [...ctx.container.querySelectorAll("eox-layout-item.panel")];
    return [...ctx.container.querySelectorAll(".map-buttons button")].flatMap(
      (button) => {
        const b = button.getBoundingClientRect();
        return panels
          .filter((panel) => {
            const p = panel.getBoundingClientRect();
            return (
              b.left < p.right &&
              b.right > p.left &&
              b.top < p.bottom &&
              b.bottom > p.top
            );
          })
          .map((panel) => `${button.textContent?.trim()} over #${panel.id}`);
      },
    );
  };

  beforeAll(async () => {
    serveByPath(axiosMock, routes);
    ctx = await bootTemplate({ endpoint: ENDPOINT });
    await userEvent.click(page.getByText(INDICATOR_TITLE, { exact: true }));
    // The Information panel shares the buttons' rows on the right side.
    await vi.waitFor(
      () => {
        if (!ctx.query("#Information") || !ctx.query(".map-buttons button")) {
          throw new Error("Information panel or map buttons not rendered");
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
