/**
 * TC-1.2.1 — Capitalize text
 * Steps: Pass "hello world" into capitalize.
 * Expected: "Hello World" (first letter of each word capitalized).
 */

import { capitalize } from "@/lib/textFormatting";

describe("TC-1.2.1 — Capitalize text", () => {
  it('returns "Hello World" for "hello world"', () => {
    expect(capitalize("hello world")).toBe("Hello World");
  });
});
