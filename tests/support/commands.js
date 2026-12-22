import { resolve } from "node:path";

/** Routes registered per session, so only they are removed again. */
const registered = new Map();

/**
 * Verify that Chromium's network service has activated CDP `Fetch` interception
 * for the test iframe after a `0 -> >=1` `context.route()` transition (Vitest #8339).
 *
 * @param {import("vitest/node").BrowserCommandContext} ctx
 */
const waitForActiveInterception = async (ctx) => {
  const probePath = "/__eodash_route_probe__";
  const probePattern = `**${probePath}`;
  /** @param {import("playwright").Route} route */
  const probeHandler = (route) =>
    route.fulfill({
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-expose-headers": "x-eodash-probe",
        "x-eodash-probe": "1",
      },
    });

  await ctx.context.route(probePattern, probeHandler);
  try {
    const target = await ctx.frame().catch(() => ctx.page);
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      const active = await target
        .evaluate(
          (url) =>
            fetch(url, {
              cache: "no-store",
              signal: AbortSignal.timeout(1000),
            }).then(
              (r) => r.headers.get("x-eodash-probe") === "1",
              () => false,
            ),
          probePath,
        )
        .catch(() => false);
      if (active) return;
      await new Promise((r) => setTimeout(r, 10));
    }
    throw new Error(
      `Timed out waiting 5000ms for Playwright route interception (${probePath})`,
    );
  } finally {
    await ctx.context.unroute(probePattern, probeHandler);
  }
};

/**
 * @param {import("vitest/node").BrowserCommandContext} ctx
 * @param {Record<string, any>} routes url fragment -> whatever `handler` takes
 * @param {(response: any) => (route: any) => unknown} handler
 */
const addRoutes = async (ctx, routes, handler) => {
  const existing = registered.get(ctx.sessionId) ?? [];
  const wasEmpty = existing.length === 0;
  for (const [fragment, response] of Object.entries(routes)) {
    /** @param {URL} url */
    const matches = (url) => url.href.includes(fragment);
    const fulfil = handler(response);
    await ctx.context.route(matches, fulfil);
    existing.push({ matches, fulfil });
  }
  registered.set(ctx.sessionId, existing);
  if (wasEmpty && existing.length > 0) {
    await waitForActiveInterception(ctx);
  }
};

/**
 * Fulfil requests whose url contains a fragment with a local file, adding the
 * CORS header the browser needs. Routing the playwright context covers every
 * transport, including the `XMLHttpRequest` OpenLayers loads features over.
 *
 * Playwright turns the browser cache off for a context while any route is
 * registered, so serve only what a test needs and stop again afterwards.
 *
 * @type {import("vitest/node").BrowserCommand<[Record<string, string>]>}
 */
export const serveFiles = async (ctx, routes) =>
  addRoutes(
    ctx,
    routes,
    (file) => (route) =>
      route.fulfill({
        path: resolve(ctx.project.config.root, file),
        headers: {
          "access-control-allow-origin": "*",
          "timing-allow-origin": "*",
        },
      }),
  );

/**
 * Answer with a synthetic response rather than a file, so a test can drive a
 * status code, a malformed body, or — with `"abort"` — a request that never
 * reaches a server. axios itself stays untouched, so it builds the real
 * `AxiosError` the interceptor then sees.
 *
 * @type {import("vitest/node").BrowserCommand<[Record<string, "abort" | {status?: number, body?: string, contentType?: string}>]>}
 */
export const serveResponses = async (ctx, routes) =>
  addRoutes(
    ctx,
    routes,
    (response) => (route) =>
      response === "abort"
        ? route.abort("failed")
        : route.fulfill({
            status: response.status ?? 200,
            body: response.body ?? "",
            contentType: response.contentType ?? "application/json",
            // `timing-allow-origin` too, or resource timing reports zero bytes for
            // anything cross-origin and a benchmark reads as having fetched nothing.
            headers: {
              "access-control-allow-origin": "*",
              "timing-allow-origin": "*",
            },
          }),
  );

/**
 * Drop those routes again. Playwright reuses one browser context per session, so
 * they would otherwise answer requests in the files that run after this one.
 *
 * @type {import("vitest/node").BrowserCommand<[]>}
 */
export const stopServingFiles = async (ctx) => {
  for (const { matches, fulfil } of registered.get(ctx.sessionId) ?? []) {
    await ctx.context.unroute(matches, fulfil);
  }
  registered.delete(ctx.sessionId);
};
