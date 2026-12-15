import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { setDatetime } from "@/store/actions";
import { datetime } from "@/store/states";
import { buildCatalog, CATALOG_URL, DATES } from "../../support/catalog";
import { serveByPath } from "../../support/fixtures";
import { bootExpert, selectIndicator, TIMEOUT } from "../../support/template";

const axiosMock = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/plugins/axios", () => ({ default: axiosMock, axios: axiosMock }));

const FIRST = "first-indicator";
const SECOND = "second-indicator";
const COMPARE = "compare-indicator";
const catalog = buildCatalog([{ id: FIRST }, { id: SECOND }, { id: COMPARE }]);
const PREVIOUS_DATETIME = DATES[0];
const LATEST_DATETIME = DATES[DATES.length - 1];

/** @type {Awaited<ReturnType<typeof bootExpert>>} */
let ctx;

beforeAll(async () => {
  serveByPath(axiosMock, catalog.routes);
  ctx = await bootExpert({
    endpoint: CATALOG_URL,
    initialUrl: `?template=expert&indicator=${FIRST}&datetime=${PREVIOUS_DATETIME.slice(0, 10)}`,
  });
});

afterAll(() => ctx?.app.unmount());

test("replaces the restored datetime with the latest date when the primary indicator changes", async () => {
  await expect
    .poll(() => ctx.store.selectedStac?.id, { timeout: TIMEOUT })
    .toBe(FIRST);
  expect(datetime.value).toBe(PREVIOUS_DATETIME);

  await selectIndicator(ctx.store, SECOND);

  expect(datetime.value).toBe(LATEST_DATETIME);
  const params = new URLSearchParams(window.location.search);
  expect(params.get("indicator")).toBe(SECOND);
  expect(params.get("datetime")).toBe(LATEST_DATETIME.slice(0, 10));
});

test("keeps the shared datetime when the primary indicator changes during comparison", async () => {
  await selectIndicator(ctx.store, SECOND);
  await ctx.store.loadSelectedCompareSTAC(catalog.hrefOf(COMPARE));
  await setDatetime(PREVIOUS_DATETIME);

  try {
    await selectIndicator(ctx.store, FIRST);

    expect(datetime.value).toBe(PREVIOUS_DATETIME);
    const params = new URLSearchParams(window.location.search);
    expect(params.get("indicator")).toBe(FIRST);
    expect(params.get("compareindicator")).toBe(COMPARE);
    expect(params.get("datetime")).toBe(PREVIOUS_DATETIME.slice(0, 10));
  } finally {
    await ctx.store.resetSelectedCompareSTAC();
  }
});
