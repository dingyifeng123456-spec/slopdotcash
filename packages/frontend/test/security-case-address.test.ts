// spec/frontend/routes.md, "A fragment destination opens its section and stays aligned until it settles or the reader takes over"
import { describe, expect, it } from "vitest";
import { caseAddress } from "../src/screens/security/cases/caseAddress.ts";

const citation = 'spec/frontend/routes.md, "A fragment destination opens its section and stays aligned until it settles or the reader takes over"';

describe("security case address", () => {
  it(`opening or closing a case keeps the fragment and every other parameter (${citation})`, () => {
    expect(caseAddress("/security", "?tab=cases", "#program", "case-1")).toBe("/security?tab=cases&case=case-1#program");
    expect(caseAddress("/security", "?tab=cases&case=case-1", "#program", undefined)).toBe("/security?tab=cases#program");
    expect(caseAddress("/inbox", "", "#program", "case-1")).toBe("/inbox?case=case-1#program");
    expect(caseAddress("/security", "?case=case-1", "", undefined)).toBe("/security");
  });
});
