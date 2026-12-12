// spec/security/terms.md, "Exclusions are frozen with the terms and stay advice"
import { describe, expect, it } from "vitest";
import { exclusionLengths } from "../src/program/exclusions.ts";

const citation = 'spec/security/terms.md, "Exclusions are frozen with the terms and stay advice"';

describe("exclusionLengths character count", () => {
  it(`counts astral characters as one code point (${citation})`, () => {
    expect(exclusionLengths({ excludedFindings: ["\u{1F600}\u{1F600}\u{1F600}"] })).toEqual([3]);
  });

  it(`counts mixed BMP and astral text by code points (${citation})`, () => {
    expect(exclusionLengths({ excludedFindings: ["a\u{1F600}b", "plain"] })).toEqual([3, 5]);
  });

  it(`returns no lengths without owner lines (${citation})`, () => {
    expect(exclusionLengths(null)).toEqual([]);
    expect(exclusionLengths({})).toEqual([]);
  });
});
