import { describe, expect, test } from "vitest";
import { decodeParam, encodeParam } from "@/utils/url-param-codec";

describe("url-param-codec", () => {
  test("encodes and decodes simple objects using URL-safe Base64 without padding", () => {
    const data = { visible: false, opacity: 0.5 };
    const encoded = encodeParam(data);
    expect(typeof encoded).toBe("string");
    expect(encoded).not.toContain("=");
    expect(encoded).not.toContain("+");
    expect(encoded).not.toContain("/");
    expect(decodeParam(encoded)).toEqual(data);
  });

  test("returns empty string or null for empty or invalid values", () => {
    expect(encodeParam(null)).toBe("");
    expect(encodeParam(undefined)).toBe("");
    expect(encodeParam({})).toBe("");
    expect(encodeParam([])).toBe("");
    expect(decodeParam("")).toBeNull();
    expect(decodeParam(null)).toBeNull();
    expect(decodeParam("!!!not-valid-base64!!!")).toBeNull();
  });

  test("preserves complex nested structures, unicode, and coordinate precision", () => {
    const complex = {
      bbox: [10.123456789, 45.678912345, 11.234567891, 46.789123456],
      text: "München, Österreich",
      num: 42,
    };
    const encoded = encodeParam(complex);
    expect(decodeParam(encoded)).toEqual(complex);
  });
});
