/**
 * Utilities for diffing, comparing, and serializing process and layer config jsonform values.
 */
import {
  collectWatchedTemplateKeys,
  extractSchemaDefaults,
  isPlainRecord,
  resolveSchemaRef,
} from "./schema-helpers";

export {
  collectWatchedTemplateKeys,
  extractSchemaDefaults,
  isPlainRecord,
  resolveSchemaRef,
};

/**
 * Checks if a value looks like an OpenLayers Feature instance.
 *
 * @param {Record<string, unknown>} record
 * @returns {record is { getProperties?: () => Record<string, unknown>; getGeometry?: () => { getType?: () => string; getCoordinates?: () => unknown } | null; getId?: () => string | number | undefined; ol_uid?: string | number }}
 */
const isOlFeatureLike = (record) =>
  typeof record.getProperties === "function" || Boolean(record.ol_uid);

/**
 * Sanitizes form values for serialization by stripping internal properties and normalizing feature objects.
 *
 * @param {unknown} val
 * @returns {unknown}
 */
export function sanitizeFormValue(val) {
  if (Array.isArray(val)) {
    return val.map((v) => sanitizeFormValue(v));
  }
  if (isPlainRecord(val)) {
    // Convert native OL features into compact GeoJSON/plain feature objects
    // while preserving non-geometry properties for matching and templates.
    if (isOlFeatureLike(val)) {
      const geom =
        typeof val.getGeometry === "function" ? val.getGeometry() : null;
      const geometry =
        geom &&
        typeof geom.getType === "function" &&
        typeof geom.getCoordinates === "function"
          ? {
              type: geom.getType(),
              coordinates: sanitizeFormValue(geom.getCoordinates()),
            }
          : undefined;
      const rawProps =
        typeof val.getProperties === "function" ? val.getProperties() : {};
      /** @type {Record<string, unknown>} */
      const properties = {};
      for (const [k, v] of Object.entries(rawProps)) {
        if (k === "geometry" || k.startsWith("_") || typeof v === "function") {
          continue;
        }
        properties[k] = sanitizeFormValue(v);
      }
      const explicitId = val.getId?.() ?? rawProps.id ?? rawProps.ID;
      /** @type {Record<string, unknown>} */
      const serialized = {
        type: "Feature",
        ...(explicitId !== undefined ? { id: explicitId } : {}),
        properties,
        ...(geometry ? { geometry } : {}),
      };
      return serialized;
    }
    /** @type {Record<string, unknown>} */
    const res = {};
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith("_") || typeof v === "function") continue;
      res[k] = sanitizeFormValue(v);
    }
    return res;
  }
  return val;
}

/**
 * Checks whether a value is considered an empty placeholder when comparing against an undefined baseline default.
 *
 * @param {unknown} val
 * @returns {boolean}
 */
function isEmptyDefaultEquivalent(val) {
  if (val === undefined || val === null || val === "") return true;
  if (Array.isArray(val) && val.length === 0) return true;
  if (isPlainRecord(val) && Object.keys(val).length === 0) {
    return true;
  }
  return false;
}

/**
 * Deeply checks whether two sanitized form values are equal, applying a relative tolerance
 * for floating-point numbers (such as range slider defaults).
 *
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
 */
export function areFormValuesEqual(a, b) {
  if (a === b) return true;
  if (typeof a === "number" && typeof b === "number") {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    const scale = Math.max(1, Math.abs(a), Math.abs(b));
    return Math.abs(a - b) <= 1e-12 * scale;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => areFormValuesEqual(item, b[idx]));
  }
  if (isPlainRecord(a) && isPlainRecord(b)) {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every(
      (k) => Object.hasOwn(b, k) && areFormValuesEqual(a[k], b[k]),
    );
  }
  return false;
}

/**
 * Computes a delta object containing only keys from `current` that differ from `baseline`.
 *
 * @param {Record<string, unknown> | null | undefined} current
 * @param {Record<string, unknown> | null | undefined} baseline
 * @returns {Record<string, unknown>}
 */
export function diffFormValues(current, baseline) {
  if (!isPlainRecord(current)) return {};
  /** @type {Record<string, unknown>} */
  const delta = {};
  for (const [key, val] of Object.entries(current)) {
    if (key.startsWith("_")) continue;
    const cleanVal = sanitizeFormValue(val);
    const hasBaselineKey = isPlainRecord(baseline) && key in baseline;
    const baseVal = hasBaselineKey
      ? sanitizeFormValue(baseline[key])
      : undefined;

    if (!hasBaselineKey && isEmptyDefaultEquivalent(cleanVal)) {
      continue;
    }

    if (!areFormValuesEqual(cleanVal, baseVal)) {
      delta[key] = cleanVal;
    }
  }
  return delta;
}

/**
 * Captures JSONEditor's materialized initial defaults into an existing baseline map once per mount,
 * without overwriting explicit schema defaults on restored root `oneOf`/`anyOf` branches or
 * incorporating URL-restored fields.
 *
 * @param {Record<string, unknown>} sanitizedValues
 * @param {Record<string, unknown> | null | undefined} currentBaseline
 * @param {Record<string, unknown> | null | undefined} restoredOverrides
 * @returns {Record<string, unknown>}
 */
export function mergeMaterializedBaseline(
  sanitizedValues,
  currentBaseline,
  restoredOverrides,
) {
  const base = isPlainRecord(currentBaseline) ? currentBaseline : {};
  const restored = isPlainRecord(restoredOverrides) ? restoredOverrides : {};
  const hasRestored = Object.keys(restored).length > 0;
  /** @type {Record<string, unknown>} */
  const nextBaseline = { ...base };
  for (const [key, value] of Object.entries(sanitizedValues)) {
    if (Object.hasOwn(restored, key)) continue;
    // When a restored override shifted the active oneOf/anyOf branch, keep any
    // explicit default already extracted from the default branch (e.g. discriminator `mode`).
    if (hasRestored && Object.hasOwn(base, key)) continue;
    nextBaseline[key] = value;
  }
  return nextBaseline;
}
