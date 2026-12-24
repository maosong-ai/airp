import { describe, expect, it } from "vitest";
import { hostOpenHrefErrorMessage } from "../src/host-copy";

describe("host-copy", () => {
  it("resolves open-href error sentences through l10n.t", () => {
    expect(
      hostOpenHrefErrorMessage("rejected-scheme", "javascript:alert(1)")
    ).toBe("This link uses a blocked URI scheme: javascript:alert(1)");
    expect(hostOpenHrefErrorMessage("not-found", "missing.ts")).toBe(
      "Could not find the file or folder: missing.ts"
    );
    expect(hostOpenHrefErrorMessage("open-failed", "https://example.com")).toBe(
      "Could not open the link: https://example.com"
    );
  });
});
