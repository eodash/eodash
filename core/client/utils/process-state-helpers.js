/**
 * Utilities for diffing and serializing process and layer config jsonform values.
 */

/** @typedef {import("json-schema").JSONSchema7} FormSchema */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isPlainRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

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
 * Extracts default values from a JSON form schema's properties (including nested objects and combinators).
 *
 * @param {FormSchema | Record<string, unknown> | null | undefined} schema
 * @returns {Record<string, unknown>}
 */
export function extractSchemaDefaults(schema) {
  if (!isPlainRecord(schema)) return {};
  /** @type {Record<string, unknown>} */
  const defaults = {};

  if (isPlainRecord(schema.default)) {
    Object.assign(defaults, JSON.parse(JSON.stringify(schema.default)));
  }

  for (const combinator of ["allOf", "oneOf", "anyOf"]) {
    const branches = schema[combinator];
    if (Array.isArray(branches) && isPlainRecord(branches[0])) {
      const branchDefaults = extractSchemaDefaults(branches[0]);
      Object.assign(defaults, branchDefaults);
    }
  }

  if (isPlainRecord(schema.properties)) {
    for (const [key, propDef] of Object.entries(schema.properties)) {
      if (!isPlainRecord(propDef)) continue;
      if ("default" in propDef && propDef.default !== undefined) {
        defaults[key] = JSON.parse(JSON.stringify(propDef.default));
      } else if (isPlainRecord(propDef.properties)) {
        const subDefaults = extractSchemaDefaults(propDef);
        if (Object.keys(subDefaults).length > 0) {
          defaults[key] = subDefaults;
        }
      }
    }
  }
  return defaults;
}
