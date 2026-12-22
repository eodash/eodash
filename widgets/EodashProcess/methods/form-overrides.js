import { areFormValuesEqual, isPlainRecord } from "@/utils/form-state-helpers";
import {
  extractSchemaDefaults,
  resolveSchemaRef,
} from "@/utils/schema-helpers";

/** @typedef {import("json-schema").JSONSchema7} FormSchema */
/** @typedef {import("json-schema").JSONSchema7Object} FormValues */

/**
 * Deeply merges two plain objects so partial nested URL deltas preserve sibling default fields.
 *
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} patch
 * @returns {Record<string, unknown>}
 */
export function deepMergeFormObjects(base, patch) {
  /** @type {Record<string, unknown>} */
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (isPlainRecord(v) && isPlainRecord(out[k])) {
      out[k] = deepMergeFormObjects(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

const SPATIAL_LEAF_FORMATS = new Set([
  "point",
  "points",
  "bounding-box",
  "bounding-boxes",
  "line",
  "lines",
  "polygon",
  "polygons",
  "feature",
  "features",
]);

/** @param {unknown} value @returns {value is number[]} */
const isCoordinates = (value) =>
  Array.isArray(value) && value.every(Number.isFinite);

/** @param {unknown} value */
const isGeoJsonFeature = (value) =>
  isPlainRecord(value) &&
  value.type === "Feature" &&
  isPlainRecord(value.geometry);

/** @param {string} type @param {unknown} value */
function matchesType(type, value) {
  switch (type) {
    case "null":
      return value === null;
    case "array":
      return Array.isArray(value);
    case "object":
      return isPlainRecord(value);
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
        (isPlainRecord(value) &&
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
  if (
    field.enum &&
    !field.enum.some((allowed) => areFormValuesEqual(allowed, value))
  )
    return false;
  if (Object.hasOwn(field, "const") && !areFormValuesEqual(field.const, value))
    return false;

  const declaredType = /** @type {FormSchema["type"] | "geojson" | "wkt"} */ (
    field.type
  );
  const types = Array.isArray(declaredType) ? declaredType : [declaredType];
  if (declaredType && !types.some((type) => type && matchesType(type, value)))
    return false;
  if (!declaredType && field.properties && !isPlainRecord(value)) return false;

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
 * @param {FormSchema} [rootSchema]
 * @param {Set<string>} [seenRefs]
 * @returns {import("json-schema").JSONSchema7Object} Applied values.
 */
export function applyFormOverrides(
  schema,
  values,
  rootSchema = schema,
  seenRefs = new Set(),
) {
  if (!isPlainRecord(values)) {
    return {};
  }

  if (typeof schema.$ref === "string" && !seenRefs.has(schema.$ref)) {
    const refName = schema.$ref;
    const resolved = resolveSchemaRef(
      refName,
      /** @type {Record<string, unknown>} */ (rootSchema),
    );
    if (resolved) {
      delete schema.$ref;
      Object.assign(schema, JSON.parse(JSON.stringify(resolved)), {
        ...schema,
      });
      seenRefs = new Set([...seenRefs, refName]);
    }
  }

  /** @type {FormValues} */
  const applied = Object.create(null);
  /** @type {FormValues} */
  const seed = Object.create(null);
  const priorDefaults = isPlainRecord(schema.default) ? schema.default : {};

  for (const [name, rawField] of Object.entries(schema.properties ?? {})) {
    if (typeof rawField === "boolean" || !Object.hasOwn(values, name)) continue;
    let field = rawField;
    let nextSeen = seenRefs;
    if (typeof field.$ref === "string" && !seenRefs.has(field.$ref)) {
      const refName = field.$ref;
      const resolved = resolveSchemaRef(
        refName,
        /** @type {Record<string, unknown>} */ (rootSchema),
      );
      if (resolved) {
        const { $ref: _omitted, ...localOverrides } = field;
        field = /** @type {FormSchema} */ ({
          ...JSON.parse(JSON.stringify(resolved)),
          ...localOverrides,
        });
        /** @type {Record<string, FormSchema>} */ (schema.properties)[name] =
          field;
        nextSeen = new Set([...seenRefs, refName]);
      }
    }
    const value = values[name];
    if (!isAllowedValue(field, value)) continue;
    const hasDrawTools = /** @type {{options?: {drawtools?: object}}} */ (field)
      .options?.drawtools;
    const isSpatialLeaf =
      hasDrawTools ||
      /** @type {string | undefined} */ (field.type) === "geojson" ||
      (typeof field.format === "string" &&
        SPATIAL_LEAF_FORMATS.has(field.format));
    if (
      isPlainRecord(value) &&
      (field.properties || field.allOf || field.oneOf || field.anyOf) &&
      !isSpatialLeaf
    ) {
      const explicitFieldDefault = isPlainRecord(field.default)
        ? field.default
        : isPlainRecord(priorDefaults[name])
          ? priorDefaults[name]
          : null;
      const nested = applyFormOverrides(field, value, rootSchema, nextSeen);
      if (Object.keys(nested).length) {
        applied[name] = nested;
        const childSeed = isPlainRecord(field.default) ? field.default : nested;
        const mergedSeed = explicitFieldDefault
          ? deepMergeFormObjects(explicitFieldDefault, childSeed)
          : childSeed;
        field.default = /** @type {FormValues} */ (mergedSeed);
        seed[name] = /** @type {FormValues} */ (mergedSeed);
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
    const overrides = applyFormOverrides(branch, values, rootSchema, seenRefs);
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
      const overrides = applyFormOverrides(
        candidate,
        values,
        rootSchema,
        seenRefs,
      );
      const matches = Object.keys(overrides).length;
      if (matches <= Object.keys(best?.overrides ?? {}).length) continue;
      best = {
        overrides,
        seed: /** @type {FormValues} */ (
          deepMergeFormObjects(
            extractSchemaDefaults(
              branch,
              /** @type {Record<string, unknown>} */ (rootSchema),
            ),
            isPlainRecord(candidate.default) ? candidate.default : overrides,
          )
        ),
      };
    }
    if (best) {
      Object.assign(applied, best.overrides);
      Object.assign(seed, best.seed);
    }
  }

  if (Object.keys(applied).length) {
    schema.default = /** @type {FormValues} */ (
      deepMergeFormObjects(priorDefaults, seed)
    );
  }
  return applied;
}
