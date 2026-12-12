// spec/security/cases.md, "A case's advisory state is the exact read the link made, shown to the contributor"
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { advisoryStateValues } from "../src/cases/advisoryStates.vibe";
import { advisoryStateLabel } from "../src/client/advisoryState.ts";

const citation =
  'spec/security/cases.md, "A case\'s advisory state is the exact read the link made, shown to the contributor"';

describe("security advisory withdrawn state", () => {
  it(`recognises and labels a withdrawn advisory (${citation})`, () => {
    expect(advisoryStateValues).toContain("withdrawn");
    expect(advisoryStateLabel("withdrawn")).toBe("Withdrawn");
  });

  it(`migration 0253 stores withdrawn and keeps existing rows (${citation})`, () => {
    const db = new DatabaseSync(":memory:");
    db.exec("CREATE TABLE security_cases (id TEXT PRIMARY KEY)");
    db.exec(readFileSync(new URL("../../../migrations/0153_security_advisory_states.sql", import.meta.url), "utf8"));
    db.prepare("INSERT INTO security_cases (id) VALUES ('case-1')").run();
    db.prepare(
      "INSERT INTO security_advisory_states (case_id, advisory_id, state, observed_at) VALUES ('case-1', 'GHSA-1', 'published', '2026-12-13T00:00:00.000Z')",
    ).run();
    db.exec(
      readFileSync(new URL("../../../migrations/0253_security_advisory_withdrawn_state.sql", import.meta.url), "utf8"),
    );
    db.prepare("UPDATE security_advisory_states SET state = 'withdrawn' WHERE case_id = 'case-1'").run();
    const row = db.prepare("SELECT state FROM security_advisory_states WHERE case_id = 'case-1'").get() as {
      state: string;
    };
    expect(row.state).toBe("withdrawn");
    db.close();
  });
});
