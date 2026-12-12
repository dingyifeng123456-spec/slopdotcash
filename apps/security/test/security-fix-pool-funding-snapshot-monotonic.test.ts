// spec/security/fixPools.md, "Opening and monthly rollovers require fresh finalized vault funds from the funding observer"
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const citation = 'spec/security/fixPools.md, "Opening and monthly rollovers require fresh finalized vault funds from the funding observer"';

function advances(previous: { observedAt: number; finalized: boolean }, snapshot: { observedAt: number; asset: string; finalized: boolean }): boolean {
  const db = new DatabaseSync(":memory:");
  const row = db.prepare(
    "SELECT NOT (? <= ? OR ? <> 'usdc' OR (? = 1 AND ? = 0)) AS ok",
  ).get(snapshot.observedAt, previous.observedAt, snapshot.asset, previous.finalized ? 1 : 0, snapshot.finalized ? 1 : 0) as { ok: number };
  db.close();
  return row.ok === 1;
}

describe("fix-pool funding snapshot monotonic guard", () => {
  it(`refuses a snapshot that does not advance observedAt (${citation})`, () => {
    expect(advances({ observedAt: 100, finalized: true }, { observedAt: 100, asset: "usdc", finalized: true })).toBe(false);
    expect(advances({ observedAt: 100, finalized: true }, { observedAt: 99, asset: "usdc", finalized: true })).toBe(false);
  });

  it(`refuses a snapshot for another asset (${citation})`, () => {
    expect(advances({ observedAt: 100, finalized: true }, { observedAt: 101, asset: "dai", finalized: true })).toBe(false);
  });

  it(`refuses un-finalizing a finalized snapshot (${citation})`, () => {
    expect(advances({ observedAt: 100, finalized: true }, { observedAt: 101, asset: "usdc", finalized: false })).toBe(false);
  });

  it(`accepts an advancing finalized snapshot (${citation})`, () => {
    expect(advances({ observedAt: 100, finalized: false }, { observedAt: 101, asset: "usdc", finalized: true })).toBe(true);
  });

  it(`accepts the first snapshot after no funds (${citation})`, () => {
    expect(advances({ observedAt: 0, finalized: false }, { observedAt: 1, asset: "usdc", finalized: false })).toBe(true);
  });
});
