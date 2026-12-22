import log from "loglevel";
import mustache from "mustache";

/**
 * Resolves a local `$ref` pointer (e.g. `#/definitions/foo`) against `rootSchema`.
 *
 * @param {string} ref
 * @param {Record<string, unknown>} rootSchema
 * @returns {Record<string, unknown> | undefined}
 */
export function resolveLocalRef(ref, rootSchema) {
  if (!ref.startsWith("#/")) return undefined;
  let current = /** @type {unknown} */ (rootSchema);
  for (const rawPart of ref.slice(2).split("/")) {
    const part = rawPart.replace(/~1/g, "/").replace(/~0/g, "~");
    if (current && typeof current === "object" && !Array.isArray(current)) {
      current = /** @type {Record<string, unknown>} */ (current)[part];
    } else if (Array.isArray(current)) {
      current = current[Number(part)];
    } else {
      return undefined;
    }
  }
  return current && typeof current === "object" && !Array.isArray(current)
    ? /** @type {Record<string, unknown>} */ (current)
    : undefined;
}

/**
 * Flattens a nested form value object into a single map keyed by property name.
 *
 * @param {Record<string, unknown>} obj
 * @returns {Record<string, unknown>}
 */
export function flattenFormValues(obj) {
  /** @type {Record<string, unknown>} */
  const result = {};
  for (const key in obj) {
    const val = obj[key];
    if (val !== null && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(
        result,
        flattenFormValues(/** @type {Record<string, unknown>} */ (val)),
      );
    } else {
      result[key] = val;
    }
  }
  return result;
}

/**
 * Deep-clones schema and sets leaf property defaults from persisted values.
 *
 * @param {Record<string, unknown>} schema
 * @param {Record<string, unknown>} values - Flat map of property name to persisted value
 * @param {Record<string, unknown>} [rawCached] - Unflattened cached form value
 * @returns {Record<string, unknown>}
 */
export function seedSchemaDefaults(schema, values, rawCached) {
  if (!schema || typeof schema !== "object" || !values) return schema;
  /** @type {Record<string, unknown>} */
  const cloned = JSON.parse(JSON.stringify(schema));
  const isAutofill = cloned.autofill === true;

  /**
   * @param {Record<string, unknown> | undefined} node
   * @param {Set<string>} seenRefs
   */
  const walk = (node, seenRefs) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string" && !seenRefs.has(node.$ref)) {
      walk(
        resolveLocalRef(node.$ref, cloned),
        new Set([...seenRefs, node.$ref]),
      );
    }
    if (node.properties && typeof node.properties === "object") {
      for (const [key, propSchema] of Object.entries(node.properties)) {
        const propRecord =
          propSchema && typeof propSchema === "object"
            ? /** @type {Record<string, unknown>} */ (propSchema)
            : undefined;
        if (key in values && propRecord && propRecord.type !== "object") {
          propRecord.default = JSON.parse(JSON.stringify(values[key]));
        } else {
          walk(propRecord, seenRefs);
        }
      }
    }
    for (const combinator of ["oneOf", "allOf", "anyOf"]) {
      const branches = node[combinator];
      if (Array.isArray(branches)) {
        branches.forEach((branch) => {
          if (branch && typeof branch === "object") {
            walk(/** @type {Record<string, unknown>} */ (branch), seenRefs);
          }
        });
      }
    }
  };
  walk(cloned, new Set());

  if (
    isAutofill &&
    cloned.properties &&
    typeof cloned.properties === "object"
  ) {
    const props = /** @type {Record<string, unknown>} */ (cloned.properties);
    const sourceObj = rawCached ?? values;
    const rawMinMax =
      sourceObj &&
      typeof sourceObj === "object" &&
      sourceObj.minmax &&
      typeof sourceObj.minmax === "object" &&
      !Array.isArray(sourceObj.minmax)
        ? /** @type {Record<string, unknown>} */ (sourceObj.minmax)
        : undefined;
    if (rawMinMax && !("minmax" in props)) {
      /** @type {Record<string, unknown>} */
      const mmProps = {};
      if (typeof rawMinMax.min === "number" && Number.isFinite(rawMinMax.min)) {
        mmProps.min = { type: "number", default: rawMinMax.min };
      }
      if (typeof rawMinMax.max === "number" && Number.isFinite(rawMinMax.max)) {
        mmProps.max = { type: "number", default: rawMinMax.max };
      }
      if (Object.keys(mmProps).length > 0) {
        props.minmax = {
          type: "object",
          title: "Value Range",
          format: "minmax",
          properties: mmProps,
        };
      }
    }
    for (const [key, val] of Object.entries(sourceObj)) {
      if (val === undefined || key in props || key === "minmax") continue;
      if (key === "min" || key === "max") {
        props[key] = {
          type: "number",
          default: JSON.parse(JSON.stringify(val)),
        };
      } else if (typeof val === "string" || typeof val === "number") {
        props[key] = {
          type: typeof val,
          default: val,
        };
      } else if (Array.isArray(val)) {
        props[key] = {
          type: "array",
          default: JSON.parse(JSON.stringify(val)),
        };
      }
    }
  }
  return cloned;
}

/**
 * Moves the oneOf/anyOf branch covering most of the persisted value's keys to
 * index 0, since json-editor opens the first branch when it rebuilds the form.
 *
 * @param {Record<string, any>} schema
 * @param {Record<string, any>} value
 * @param {Record<string, unknown>} [rootSchema]
 * @returns {Record<string, any>}
 */
export function openPersistedBranch(schema, value, rootSchema = schema) {
  const combinator = ["oneOf", "anyOf"].find((c) => Array.isArray(schema[c]));
  if (!combinator) return schema;
  /** @type {Record<string, any>[]} */
  const branches = schema[combinator];
  // the same fit json-editor uses: most defined properties, then fewest missing
  const fits = branches.map((rawBranch) => {
    const branch =
      typeof rawBranch?.$ref === "string"
        ? (resolveLocalRef(rawBranch.$ref, rootSchema) ?? rawBranch)
        : rawBranch;
    const keys = Object.keys(branch?.properties ?? {});
    const match = keys.filter((key) => value[key] !== undefined).length;
    return { match, extra: keys.length - match };
  });
  const index = fits.reduce(
    (best, fit, i) =>
      fit.match > fits[best].match ||
      (fit.match === fits[best].match && fit.extra < fits[best].extra)
        ? i
        : best,
    0,
  );
  return {
    ...schema,
    [combinator]: [branches[index], ...branches.filter((_, i) => i !== index)],
  };
}

/**
 * Evaluates template properties defined on a schema (using mustache) against current form values,
 * traversing combinators (`allOf`/`oneOf`/`anyOf`) and local `$ref` pointers.
 *
 * @param {Record<string, unknown>} schema
 * @param {Record<string, unknown>} values
 * @returns {Record<string, unknown>}
 */
export function evaluateTemplateProperties(schema, values) {
  if (
    !schema ||
    typeof schema !== "object" ||
    !values ||
    typeof values !== "object"
  ) {
    return values;
  }
  /** @type {Record<string, unknown>} */
  const result = { ...values };

  /**
   * @param {Record<string, unknown> | undefined} node
   * @param {Set<string>} seenRefs
   */
  const walk = (node, seenRefs) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string" && !seenRefs.has(node.$ref)) {
      walk(
        resolveLocalRef(node.$ref, schema),
        new Set([...seenRefs, node.$ref]),
      );
    }
    if (node.properties && typeof node.properties === "object") {
      for (const [key, rawPropDef] of Object.entries(node.properties)) {
        const propDef =
          rawPropDef &&
          typeof rawPropDef === "object" &&
          typeof (/** @type {Record<string, unknown>} */ (rawPropDef).$ref) ===
            "string"
            ? resolveLocalRef(
                /** @type {string} */ (
                  /** @type {Record<string, unknown>} */ (rawPropDef).$ref
                ),
                schema,
              )
            : rawPropDef;
        if (
          propDef &&
          typeof propDef === "object" &&
          "template" in propDef &&
          typeof propDef.template === "string" &&
          (result[key] === undefined ||
            result[key] === null ||
            result[key] === "")
        ) {
          try {
            result[key] = mustache.render(propDef.template, values);
          } catch (e) {
            log.warn(
              `[eodash] failed to render schema template for property ${key}:`,
              e,
            );
          }
        }
        walk(
          propDef && typeof propDef === "object"
            ? /** @type {Record<string, unknown>} */ (propDef)
            : undefined,
          seenRefs,
        );
      }
    }
    for (const combinator of ["allOf", "oneOf", "anyOf"]) {
      const branches = node[combinator];
      if (!Array.isArray(branches)) continue;
      if (combinator === "allOf") {
        for (const branch of branches) {
          if (branch && typeof branch === "object") {
            walk(/** @type {Record<string, unknown>} */ (branch), seenRefs);
          }
        }
      } else {
        const opened = openPersistedBranch(node, values, schema);
        const firstBranch = Array.isArray(opened[combinator])
          ? opened[combinator][0]
          : undefined;
        walk(
          firstBranch && typeof firstBranch === "object"
            ? /** @type {Record<string, unknown>} */ (firstBranch)
            : undefined,
          seenRefs,
        );
      }
    }
  };
  walk(schema, new Set());
  return result;
}

/**
 * Locates the first sub-schema matching a specific format by walking properties and combinators.
 * Returns the schema path from the root as an array of keys/indices, or undefined if not found.
 *
 * @param {Record<string, any> | null | undefined} schema
 * @param {string} [format="bands"]
 * @returns {(string | number)[] | undefined}
 */
export function getBandsProperty(schema, format = "bands") {
  if (!schema || typeof schema !== "object") return undefined;
  if (schema.format === format) return [];

  if (schema.properties) {
    for (const key of Object.keys(schema.properties)) {
      const sub = getBandsProperty(schema.properties[key], format);
      if (sub) return ["properties", key, ...sub];
    }
  }

  for (const combinator of ["oneOf", "allOf", "anyOf"]) {
    if (!Array.isArray(schema[combinator])) continue;
    for (let i = 0; i < schema[combinator].length; i++) {
      const sub = getBandsProperty(schema[combinator][i], format);
      if (sub) return [combinator, i, ...sub];
    }
  }

  return undefined;
}
