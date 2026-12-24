import type { AirpDocumentSnapshot } from "@airp/renderer-contract";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { emitDocumentBody } from "../src/emit-document.js";

const sourceRefsSnapshot = {
  schemaVersion: "1.0.0",
  meta: {
    title: "Source refs",
    kind: "generic",
    sourceRefs: [
      { type: "path", value: "schema.json", label: "Schema" },
      { type: "pr", value: "12", label: "Pull request" },
      { type: "issue", value: "34", label: "Issue" },
    ],
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },
  blocks: [{ type: "paragraph", text: "Hello AIRP." }],
} as AirpDocumentSnapshot;

describe("sourceRefs path outlets", () => {
  it("renders path as a link and keeps pr and issue display-only", () => {
    const { bodyHtml } = emitDocumentBody(sourceRefsSnapshot, "en");
    const dom = new JSDOM(`<!doctype html><body>${bodyHtml}</body>`);
    const document = dom.window.document;

    const pathRef = document.querySelector(
      '[data-doc-source-ref][data-source-type="path"][href="schema.json"]'
    );
    expect(pathRef?.tagName).toBe("A");

    for (const type of ["pr", "issue"]) {
      const item = document.querySelector(
        `[data-doc-source-ref][data-source-type="${type}"]`
      );
      expect(item).not.toBeNull();
      expect(item?.tagName).not.toBe("A");
      expect(item?.hasAttribute("href")).toBe(false);
    }

    dom.window.close();
  });
});
