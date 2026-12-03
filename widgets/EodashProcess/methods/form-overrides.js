import { extractSchemaDefaults } from "@/utils/process-state-helpers";

/** @typedef {import("json-schema").JSONSchema7} FormSchema */
/** @typedef {import("json-schema").JSONSchema7Object} FormValues */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/** @param {unknown} a @param {unknown} b @returns {boolean} */
function equalJson(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length && a.every((value, i) => equalJson(value, b[i]))
    );
  }
  return (
    isObject(a) &&
    isObject(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(
      (key) => Object.hasOwn(b, key) && equalJson(a[key], b[key]),
    )
  );
}

/** @param {unknown} value @returns {value is number[]} */
const isCoordinates = (value) =>
  Array.isArray(value) && value.every(Number.isFinite);

/** @param {unknown} value */
const isGeoJsonFeature = (value) =>
  isObject(value) && value.type === "Feature" && isObject(value.geometry);

/** @param {string} type @param {unknown} value */
function matchesType(type, value) {
  switch (type) {
    case "null":
      return value === null;
    case "array":
      return Array.isArray(value);
    case "object":
      return isObject(value);
    case "integer":
      return Number.isInteger(value);
    case "number":
      return Number.isFinite(value);
    case "string":
    case "wkt":
      return typeof value === "string";
    case "boolean":
      return typeof value === "boolean";
    case "geojson":
      return (
        isGeoJsonFeature(value) ||
        (isObject(value) &&
          value.type === "FeatureCollection" &&
          Array.isArray(value.features) &&
          value.features.every(isGeoJsonFeature))
      );
    default:
      return false;
  }
}

/** Check the shape of the supplied value, not required fields that a delta omits.
 * @param {FormSchema} field
 * @param {unknown} value
 * @returns {boolean}
 */
function isAllowedValue(field, value) {
  if (field.enum && !field.enum.some((allowed) => equalJson(allowed, value)))
    return false;
  if (Object.hasOwn(field, "const") && !equalJson(field.const, value))
    return false;

  const declaredType = /** @type {FormSchema["type"] | "geojson" | "wkt"} */ (
    field.type
  );
  const types = Array.isArray(declaredType) ? declaredType : [declaredType];
  if (declaredType && !types.some((type) => type && matchesType(type, value)))
    return false;
  if (!declaredType && field.properties && !isObject(value)) return false;

  // Spatial formats can declare no JSON Schema type (e.g. a bbox).
  if (declaredType !== "geojson" && declaredType !== "wkt") {
    /** @param {unknown} coordinates */
    const isPosition = (coordinates) =>
      isCoordinates(coordinates) && coordinates.length >= 2;
    /** @param {unknown} coordinates */
    const isBBox = (coordinates) =>
      isCoordinates(coordinates) && coordinates.length === 4;
    /** @param {unknown} coordinates */
    const isLine = (coordinates) =>
      Array.isArray(coordinates) &&
      coordinates.length >= 2 &&
      coordinates.every(isPosition);
    /** @type {Record<string, (item: unknown) => boolean>} */
    const spatialFormats = {
      point: isPosition,
      "bounding-box": isBBox,
      line: isLine,
    };
    const format = field.format;
    if (
      format &&
      Object.hasOwn(spatialFormats, format) &&
      !spatialFormats[format](value)
    )
      return false;
    const singleFormat =
      format === "bounding-boxes" ? "bounding-box" : format?.replace(/s$/, "");
    if (
      singleFormat &&
      format !== singleFormat &&
      Object.hasOwn(spatialFormats, singleFormat) &&
      !(Array.isArray(value) && value.every(spatialFormats[singleFormat]))
    )
      return false;
  }

  if (Array.isArray(value) && field.items !== undefined) {
    const items = field.items;
    if (
      !value.every((item, index) => {
        const schema = Array.isArray(items)
          ? (items[index] ?? field.additionalItems)
          : items;
        return typeof schema === "object"
          ? isAllowedValue(schema, item)
          : schema !== false;
      })
    )
      return false;
  }
  return true;
}

/**
 * Seed schema-declared values without introducing additional form fields. Object
 * defaults are also updated because JSONEditor uses them to choose a oneOf or
 * anyOf branch, and they take precedence over individual property defaults.
 * Mutates only the caller's private schema copy.
 *
 * @param {FormSchema} schema
 * @param {Record<string, unknown> | null} values
 * @returns {import("json-schema").JSONSchema7Object} Applied values.
 */
export function applyFormOverrides(schema, values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return {};
  }

  /** @type {FormValues} */
  const applied = Object.create(null);
  /** @type {FormValues} */
  const seed = Object.create(null);
  for (const [name, field] of Object.entries(schema.properties ?? {})) {
    if (typeof field === "boolean" || !Object.hasOwn(values, name)) continue;
    const value = values[name];
    if (!isAllowedValue(field, value)) continue;
    const hasDrawTools = /** @type {{options?: {drawtools?: object}}} */ (field)
      .options?.drawtools;
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      (field.properties || field.allOf || field.oneOf || field.anyOf) &&
      !hasDrawTools
    ) {
      const nested = applyFormOverrides(
        field,
        /** @type {Record<string, unknown>} */ (value),
      );
      if (Object.keys(nested).length) {
        applied[name] = nested;
        seed[name] = field.default ?? nested;
      }
    } else {
      const copy = JSON.parse(JSON.stringify(value));
      field.default = copy;
      applied[name] = copy;
      seed[name] = copy;
    }
  }

  for (const branch of schema.allOf ?? []) {
    if (typeof branch === "boolean") continue;
    const overrides = applyFormOverrides(branch, values);
    Object.assign(applied, overrides);
    Object.assign(seed, branch.default ?? overrides);
  }

  // An alternative may require other fields besides those in the URL delta.
  // Use defaults from the alternative with the most matching saved fields,
  // not defaults from the first branch (which may leave the seed invalid).
  for (const alternatives of [schema.oneOf, schema.anyOf]) {
    /** @type {{ overrides: FormValues; seed: FormValues } | undefined} */
    let best;
    for (const branch of alternatives ?? []) {
      if (typeof branch === "boolean") continue;
      const candidate = JSON.parse(JSON.stringify(branch));
      const overrides = applyFormOverrides(candidate, values);
      const matches = Object.keys(overrides).length;
      if (matches <= Object.keys(best?.overrides ?? {}).length) continue;
      best = {
        overrides,
        seed: { ...extractSchemaDefaults(branch), ...candidate.default },
      };
    }
    if (best) {
      Object.assign(applied, best.overrides);
      Object.assign(seed, best.seed);
    }
  }

  if (Object.keys(applied).length) {
    const defaults = schema.default;
    schema.default = {
      ...(defaults && typeof defaults === "object" && !Array.isArray(defaults)
        ? defaults
        : {}),
      ...seed,
    };
  }
  return applied;
}
