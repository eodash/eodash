import { extractSchemaDefaults } from "@/utils/process-state-helpers";

/** @typedef {import("json-schema").JSONSchema7} FormSchema */
/** @typedef {import("json-schema").JSONSchema7Object} FormValues */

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
