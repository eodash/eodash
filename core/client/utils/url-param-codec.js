/**
 * Base64url encode and decode utilities for compact URL parameters.
 * Encodes UTF-8 JSON payloads into unpadded URL-safe Base64 strings.
 */

const CHUNK_SIZE = 8192;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

/**
 * Encodes a plain object into an unpadded URL-safe Base64 string.
 * Returns an empty string for null, undefined, or empty objects/arrays.
 *
 * @param {unknown} data
 * @returns {string}
 */
export function encodeParam(data) {
  if (data === null || data === undefined) {
    return "";
  }
  if (typeof data === "object" && Object.keys(data).length === 0) {
    return "";
  }
  try {
    const bytes = textEncoder.encode(JSON.stringify(data));
    let binary = "";
    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK_SIZE));
    }
    return btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  } catch (err) {
    console.error("[eodash] Failed to base64url encode parameter:", err);
    return "";
  }
}

/**
 * Decodes a URL-safe Base64 string back into a parsed JSON plain object, or null if invalid.
 *
 * @template {Record<string, unknown>} [T=Record<string, unknown>]
 * @param {string | null | undefined} str
 * @returns {T | null}
 */
export function decodeParam(str) {
  if (
    !str ||
    typeof str !== "string" ||
    str.length % 4 === 1 ||
    !/^[A-Za-z0-9\-_]+={0,2}$/.test(str)
  ) {
    return null;
  }
  try {
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) {
      base64 += "=";
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(textDecoder.decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return /** @type {T} */ (parsed);
  } catch (err) {
    console.warn("[eodash] Failed to decode base64url parameter:", err);
    return null;
  }
}
