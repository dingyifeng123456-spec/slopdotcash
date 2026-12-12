// spec/projects/definition.md, "A project has one canonical identity"
import { describe, expect, it } from "vitest";
import { normalizeXInput } from "../src/kernels/projectLinks.ts";

const citation = 'spec/projects/definition.md, "A project has one canonical identity"';

describe("project X link app routes", () => {
  it(`refuses X app routes as profile links (${citation})`, () => {
    for (const input of [
      "https://x.com/home",
      "https://x.com/explore",
      "https://x.com/notifications",
      "https://x.com/messages",
      "https://x.com/search",
      "https://x.com/settings",
      "https://x.com/i",
      "x.com/Home",
      "@home",
      "explore",
    ]) {
      expect(normalizeXInput(input), input).toBeUndefined();
    }
  });

  it(`still accepts a real profile (${citation})`, () => {
    expect(normalizeXInput("https://x.com/slopdotcash")).toBeDefined();
    expect(normalizeXInput("@slopdotcash")).toBeDefined();
  });
});
