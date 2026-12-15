/**
 * Utilities for diffing and serializing process and layer config jsonform values.
 */

/**
 * Sanitizes form values for serialization by stripping internal properties and normalizing feature objects.
 *
 * @param {any} val
 * @returns {any}
 */
export function sanitizeFormValue(val) {
  if (Array.isArray(val)) {
    return val.map((v) => sanitizeFormValue(v));
  }
  if (val && typeof val === "object") {
    // Convert native OL features into compact GeoJSON/plain feature objects
    // while preserving non-geometry properties for matching and templates.
    if (typeof val.getProperties === "function" || val.ol_uid) {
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
      /** @type {Record<string, any>} */
      const properties = {};
      for (const [k, v] of Object.entries(rawProps)) {
        if (k === "geometry" || k.startsWith("_") || typeof v === "function") {
          continue;
        }
        properties[k] = sanitizeFormValue(v);
      }
      const explicitId = val.getId?.() ?? rawProps.id ?? rawProps.ID;
      /** @type {Record<string, any>} */
      const serialized = {
        type: "Feature",
        ...(explicitId !== undefined ? { id: explicitId } : {}),
        properties,
        ...(geometry ? { geometry } : {}),
      };
      return serialized;
    }
    /** @type {Record<string, any>} */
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
 * @param {any} val
 * @returns {boolean}
 */
function isEmptyDefaultEquivalent(val) {
  if (val === undefined || val === null || val === "") return true;
  if (Array.isArray(val) && val.length === 0) return true;
  if (
    typeof val === "object" &&
    !Array.isArray(val) &&
    Object.keys(val).length === 0
  ) {
    return true;
  }
  return false;
}

/**
 * Deeply checks whether two sanitized form values are equal, applying a relative tolerance
 * for floating-point numbers (such as range slider defaults).
 *
 * @param {any} a
 * @param {any} b
 * @returns {boolean}
 */
function areFormValuesEqual(a, b) {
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
  if (
    a &&
    b &&
    typeof a === "object" &&
    typeof b === "object" &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every(
      (k) =>
        Object.prototype.hasOwnProperty.call(b, k) &&
        areFormValuesEqual(a[k], b[k]),
    );
  }
  return false;
}

/**
 * Computes a delta object containing only keys from `current` that differ from `baseline`.
 *
 * @param {Record<string, any> | null | undefined} current
 * @param {Record<string, any> | null | undefined} baseline
 * @returns {Record<string, any>}
 */
export function diffFormValues(current, baseline) {
  if (!current || typeof current !== "object") return {};
  /** @type {Record<string, any>} */
  const delta = {};
  for (const [key, val] of Object.entries(current)) {
    if (key.startsWith("_")) continue;
    const cleanVal = sanitizeFormValue(val);
    const hasBaselineKey =
      baseline && typeof baseline === "object" && key in baseline;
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
 * @param {Record<string, any> | null | undefined} schema
 * @returns {Record<string, any>}
 */
export function extractSchemaDefaults(schema) {
  if (!schema || typeof schema !== "object") return {};
  /** @type {Record<string, any>} */
  const defaults = {};

  if (schema.default && typeof schema.default === "object") {
    Object.assign(defaults, JSON.parse(JSON.stringify(schema.default)));
  }

  for (const combinator of ["allOf", "oneOf", "anyOf"]) {
    if (Array.isArray(schema[combinator]) && schema[combinator][0]) {
      const branchDefaults = extractSchemaDefaults(schema[combinator][0]);
      Object.assign(defaults, branchDefaults);
    }
  }

  if (schema.properties && typeof schema.properties === "object") {
    for (const [key, propDef] of Object.entries(schema.properties)) {
      if (!propDef || typeof propDef !== "object") continue;
      if ("default" in propDef && propDef.default !== undefined) {
        defaults[key] = JSON.parse(JSON.stringify(propDef.default));
      } else if (propDef.properties && typeof propDef.properties === "object") {
        const subDefaults = extractSchemaDefaults(propDef);
        if (Object.keys(subDefaults).length > 0) {
          defaults[key] = subDefaults;
        }
      }
    }
  }
  return defaults;
}
