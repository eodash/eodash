import { resolveLocalRef } from "@eodash/stac/helpers";

/** @typedef {import("json-schema").JSONSchema7} FormSchema */

/** @param {unknown} value @returns {value is Record<string, unknown>} */
export const isPlainRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export { resolveLocalRef as resolveSchemaRef };

/**
 * Collects property keys defined as mustache template properties (`template` + `watch`)
 * across a JSON schema, including `allOf`/`oneOf`/`anyOf` branches and local `$ref` pointers.
 *
 * @param {FormSchema | Record<string, unknown> | null | undefined} schema
 * @returns {Set<string>}
 */
export function collectWatchedTemplateKeys(schema) {
  /** @type {Set<string>} */
  const keys = new Set();
  if (!isPlainRecord(schema)) return keys;

  /**
   * @param {Record<string, unknown> | undefined} node
   * @param {Set<string>} seenRefs
   */
  const walk = (node, seenRefs) => {
    if (!isPlainRecord(node)) return;
    if (typeof node.$ref === "string" && !seenRefs.has(node.$ref)) {
      walk(
        resolveLocalRef(node.$ref, schema),
        new Set([...seenRefs, node.$ref]),
      );
    }
    if (isPlainRecord(node.properties)) {
      for (const [key, rawPropDef] of Object.entries(node.properties)) {
        if (!isPlainRecord(rawPropDef)) continue;
        const propDef =
          typeof rawPropDef.$ref === "string"
            ? (resolveLocalRef(rawPropDef.$ref, schema) ?? rawPropDef)
            : rawPropDef;
        if ("template" in propDef && "watch" in propDef) {
          keys.add(key);
        }
        walk(propDef, seenRefs);
      }
    }
    for (const combinator of ["allOf", "oneOf", "anyOf"]) {
      const branches = node[combinator];
      if (!Array.isArray(branches)) continue;
      for (const branch of branches) {
        if (isPlainRecord(branch)) walk(branch, seenRefs);
      }
    }
  };
  walk(schema, new Set());
  return keys;
}

/**
 * Extracts default values from a JSON form schema's properties (including nested objects,
 * `allOf` / `oneOf` / `anyOf` combinators, and local `$ref` pointers).
 *
 * @param {FormSchema | Record<string, unknown> | null | undefined} schema
 * @param {Record<string, unknown>} [rootSchema]
 * @param {Set<string>} [seenRefs]
 * @returns {Record<string, unknown>}
 */
export function extractSchemaDefaults(
  schema,
  rootSchema,
  seenRefs = new Set(),
) {
  if (!isPlainRecord(schema)) return {};
  const root = rootSchema ?? schema;
  /** @type {Record<string, unknown>} */
  const defaults = {};

  if (typeof schema.$ref === "string" && !seenRefs.has(schema.$ref)) {
    const resolved = resolveLocalRef(schema.$ref, root);
    if (resolved) {
      Object.assign(
        defaults,
        extractSchemaDefaults(
          resolved,
          root,
          new Set([...seenRefs, schema.$ref]),
        ),
      );
    }
  }

  if (isPlainRecord(schema.default)) {
    Object.assign(defaults, JSON.parse(JSON.stringify(schema.default)));
  }

  if (Array.isArray(schema.allOf)) {
    for (const branch of schema.allOf) {
      if (isPlainRecord(branch)) {
        Object.assign(defaults, extractSchemaDefaults(branch, root, seenRefs));
      }
    }
  }

  for (const combinator of ["oneOf", "anyOf"]) {
    const branches = schema[combinator];
    if (Array.isArray(branches) && isPlainRecord(branches[0])) {
      Object.assign(
        defaults,
        extractSchemaDefaults(branches[0], root, seenRefs),
      );
    }
  }

  if (isPlainRecord(schema.properties)) {
    for (const [key, rawPropDef] of Object.entries(schema.properties)) {
      if (!isPlainRecord(rawPropDef)) continue;
      const propDef =
        typeof rawPropDef.$ref === "string" && !seenRefs.has(rawPropDef.$ref)
          ? {
              ...(resolveLocalRef(rawPropDef.$ref, root) ?? {}),
              ...rawPropDef,
            }
          : rawPropDef;
      const nextSeen =
        typeof rawPropDef.$ref === "string"
          ? new Set([...seenRefs, rawPropDef.$ref])
          : seenRefs;
      if ("default" in propDef && propDef.default !== undefined) {
        defaults[key] = JSON.parse(JSON.stringify(propDef.default));
      } else if (
        isPlainRecord(propDef.properties) ||
        Array.isArray(propDef.allOf) ||
        Array.isArray(propDef.oneOf) ||
        Array.isArray(propDef.anyOf)
      ) {
        const subDefaults = extractSchemaDefaults(propDef, root, nextSeen);
        if (Object.keys(subDefaults).length > 0) {
          defaults[key] = isPlainRecord(defaults[key])
            ? { ...defaults[key], ...subDefaults }
            : subDefaults;
        }
      }
    }
  }
  return defaults;
}
