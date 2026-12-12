// spec/security/reportNotices.md, "Each ISO week a project with reports undecided 7+ days sends its reviewers one Inbox notice"
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";

const citation =
  'spec/security/reportNotices.md, "Each ISO week a project with reports undecided 7+ days sends its reviewers one Inbox notice"';

// The steward-fallback predicate from reminders.vibe: a project with no
// technical approvers names the steward, whether the list is missing,
// empty, or null.
const fallback = `(json_type(manifest, '$.securityBounty.approvers.technical') IS NULL
  OR json_type(manifest, '$.securityBounty.approvers.technical') = 'null'
  OR (json_type(manifest, '$.securityBounty.approvers.technical') = 'array'
    AND json_array_length(manifest, '$.securityBounty.approvers.technical') = 0))`;

describe("security reminder steward fallback", () => {
  it(`names the steward when technical approvers are missing, empty, or null (${citation})`, () => {
    const db = new DatabaseSync(":memory:");
    const check = db.prepare(`SELECT ${fallback} AS fallback FROM (SELECT ? AS manifest)`);
    const manifests = [
      JSON.stringify({ securityBounty: { approvers: {} } }),
      JSON.stringify({ securityBounty: { approvers: { technical: [] } } }),
      JSON.stringify({ securityBounty: { approvers: { technical: null } } }),
      JSON.stringify({ securityBounty: { approvers: { technical: ["alice"] } } }),
    ];
    expect(manifests.map((manifest) => (check.get(manifest) as { fallback: number }).fallback)).toEqual([1, 1, 1, 0]);
  });
});
