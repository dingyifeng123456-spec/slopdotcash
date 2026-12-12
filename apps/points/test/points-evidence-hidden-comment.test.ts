// spec/contributor/artifactTransport.md, "Each request carries a credential only at the GitHub authority"
import { describe, expect, it } from "vitest";
import { trustedArtifacts } from "../src/collect/evidence/policy.vibe";

const attachment = "https://github.com/user-attachments/assets/12345678-1234-1234-1234-123456789abc";
const citation = 'spec/contributor/artifactTransport.md, "Each request carries a credential only at the GitHub authority"';

describe("points evidence hidden in an HTML comment", () => {
  it(`does not count an artifact link only inside a comment (${citation})`, () => {
    const hidden = `<!-- evidence-row:backend-logs -->\n<!-- [Backend logs](${attachment}) -->`;
    expect(trustedArtifacts(hidden, ["acme/widget"])).toEqual([]);
    const visible = `<!-- evidence-row:backend-logs -->\n[Backend logs](${attachment})`;
    expect(trustedArtifacts(visible, ["acme/widget"])).toHaveLength(1);
  });
});
