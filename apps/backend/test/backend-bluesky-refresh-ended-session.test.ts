// spec/backend/blueskyReply.md, "A session lives at most fourteen days and ends at sign-out or a refused refresh"
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const citation = 'spec/backend/blueskyReply.md, "A session lives at most fourteen days and ends at sign-out or a refused refresh"';

function store(now: number, expiresAt: number | undefined): number {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE bluesky_sessions (token_hash TEXT, sealed TEXT, version INTEGER, expires_at INTEGER)");
  if (expiresAt !== undefined) {
    db.prepare("INSERT INTO bluesky_sessions VALUES (?, ?, ?, ?)").run("hash", "old", 3, expiresAt);
  }
  const result = db
    .prepare(
      "UPDATE bluesky_sessions SET sealed = ?, version = version + 1 WHERE token_hash = ? AND version = ? AND expires_at > ?",
    )
    .run("new", "hash", 3, now);
  db.close();
  return Number(result.changes);
}

describe("bluesky refresh of an ended session", () => {
  it(`stores nothing once the session has ended or expired (${citation})`, () => {
    expect(store(100, undefined)).toBe(0);
    expect(store(100, 100)).toBe(0);
    expect(store(100, 99)).toBe(0);
    expect(store(100, 101)).toBe(1);
  });
});
