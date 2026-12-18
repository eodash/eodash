import { beforeEach, describe, expect, test, vi } from "vitest";
import { mdiEarth, mdiLatitude } from "@mdi/js";
import EodashProjectionSwitcher from "^/EodashMap/EodashProjectionSwitcher.vue";
import { availableMapProjection, isGlobe, mapProjection } from "@/store/states";
import { mountComponent } from "../../support/mount";

const actions = vi.hoisted(() => ({ selectMapProjection: vi.fn() }));
vi.mock("@/store/actions", () => actions);
const emit = vi.hoisted(() => vi.fn());
vi.mock("@/composables/useActivity", () => ({ useEodashActivity: () => emit }));

const ARCTIC = { name: "EPSG:5041", def: "+proj=stere +lat_0=90" };
const options = {
  "EPSG:3857": { projection: "EPSG:3857" },
  "EPSG:4326": { projection: "EPSG:4326", icon: mdiLatitude },
  "EPSG:5041": { projection: ARCTIC },
  globe: { projection: "globe", icon: mdiEarth },
};

/** @param {Record<string, unknown>} [props] */
const mountSwitcher = (props = { options }) =>
  mountComponent(EodashProjectionSwitcher, { props });

const triggerIcon = () =>
  document.querySelector(".projection-switcher path")?.getAttribute("d");

const openMenu = async () => {
  /** @type {HTMLElement | null} */ (
    document.querySelector(".projection-switcher")
  )?.click();
  await vi.waitFor(() =>
    expect(document.querySelector(".projection-menu")).toBeTruthy(),
  );
};

/** @param {string} text */
const entry = (text) =>
  [...document.querySelectorAll(".projection-menu .v-list-item")].find((el) =>
    el.textContent?.includes(text),
  );

describe("EodashProjectionSwitcher", () => {
  beforeEach(() => {
    isGlobe.value = false;
    availableMapProjection.value = "";
    mapProjection.value = "";
    actions.selectMapProjection.mockReset();
    emit.mockClear();
  });

  test("marks the shown 2D projection and shows its icon on the button", async () => {
    mapProjection.value = "EPSG:4326";
    await mountSwitcher();
    expect(triggerIcon()).toBe(mdiLatitude);

    await openMenu();
    expect(entry("WGS 84")?.classList).toContain("v-list-item--active");
    expect(entry("Web Mercator")?.classList).not.toContain(
      "v-list-item--active",
    );
  });

  test("marks the globe, not the remembered 2D projection, while in 3D", async () => {
    mapProjection.value = "EPSG:4326";
    isGlobe.value = true;
    await mountSwitcher();
    expect(triggerIcon()).toBe(mdiEarth);

    await openMenu();
    expect(entry("3D globe")?.classList).toContain("v-list-item--active");
    expect(entry("WGS 84")?.classList).not.toContain("v-list-item--active");
  });

  test("picks a projection with its configured definition", async () => {
    await mountSwitcher();
    await openMenu();

    /** @type {HTMLElement | undefined} */ (entry("EPSG:5041"))?.click();
    expect(actions.selectMapProjection).toHaveBeenCalledWith(ARCTIC);
  });

  test("reports projection-change only when the projection changed", async () => {
    actions.selectMapProjection.mockImplementation(() => {
      isGlobe.value = true;
    });
    await mountSwitcher();
    await openMenu();

    /** @type {HTMLElement | undefined} */ (entry("3D globe"))?.click();
    await vi.waitFor(() =>
      expect(emit).toHaveBeenCalledExactlyOnceWith(
        "projection-change",
        { projection: "globe", previousProjection: "EPSG:3857" },
        expect.any(MouseEvent),
      ),
    );

    await openMenu();
    /** @type {HTMLElement | undefined} */ (entry("3D globe"))?.click();
    await vi.waitFor(() =>
      expect(actions.selectMapProjection).toHaveBeenCalledTimes(2),
    );
    expect(emit).toHaveBeenCalledOnce();
  });

  test("marks the selected collection's own projection", async () => {
    availableMapProjection.value = "EPSG:5041";
    await mountSwitcher();
    await openMenu();

    const native = '[title="The collection\'s native projection"]';
    expect(entry("EPSG:5041")?.querySelector(native)).toBeTruthy();
    expect(entry("Web Mercator")?.querySelector(native)).toBeNull();
  });

  test("renders nothing with a single option", async () => {
    await mountSwitcher({
      options: { "EPSG:3857": { projection: "EPSG:3857" } },
    });

    expect(document.querySelector(".projection-switcher")).toBeNull();
  });
});
