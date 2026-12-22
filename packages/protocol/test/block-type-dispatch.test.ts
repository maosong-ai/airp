import { readFile } from "node:fs/promises";
import { documentPath } from "@airp/test-kit";
import { describe, expect, it } from "vitest";
import { getSchemaSet, hasSchemaVersion } from "../src/index.js";

const BASELINE_OK: Record<string, boolean> = {
  "invalid/authors-on-1.1.0.airp.json": false,
  "invalid/bad-schema-version.airp.json": false,
  "invalid/duplicate-at-id-1.1.0.airp.json": true,
  "invalid/duplicate-block-id.airp.json": true,
  "invalid/i18n-default-locale-missing.airp.json": true,
  "invalid/i18n-localized-missing-default.airp.json": true,
  "invalid/invalid-at-id-pattern-1.1.0.airp.json": false,
  "invalid/localized-map-on-1.1.0.airp.json": false,
  "invalid/missing-at-id-1.1.0.airp.json": false,
  "invalid/missing-meta.airp.json": false,
  "invalid/multi-locale-on-1.1.0.airp.json": false,
  "invalid/ui-on-1.1.0.airp.json": false,
  "invalid/codediff-missing-payload-1.1.0.airp.json": false,
  "invalid/unknown-block-type.airp.json": false,
  "valid/callout-extra-tone-1.0.0.airp.json": false,
  "valid/html-blocks.airp.json": true,
  "valid/locale-partial-title.airp.json": true,
  "valid/markdown-blocks.airp.json": true,
  "valid/mermaid-bad-source.airp.json": true,
  "valid/mermaid-ok-1.1.0.airp.json": true,
  "valid/mermaid-ok.airp.json": true,
  "valid/minimal-1.1.0-zh.airp.json": true,
  "valid/minimal-1.1.0.airp.json": true,
  "valid/minimal.airp.json": true,
  "valid/openquestion-extra-impact-1.0.0.airp.json": false,
  "valid/page-toc.airp.json": true,
  "valid/richtext-locale-map-1.0.0.airp.json": true,
  "valid/section-at-id-1.1.0.airp.json": true,
};

async function loadDocument(rel: string): Promise<unknown> {
  return JSON.parse(await readFile(documentPath(rel), "utf8"));
}

function schemaVersionOf(data: unknown): "1.0.0" | "1.1.0" {
  if (
    data &&
    typeof data === "object" &&
    "schemaVersion" in data &&
    typeof data.schemaVersion === "string" &&
    hasSchemaVersion(data.schemaVersion)
  ) {
    return data.schemaVersion;
  }
  return "1.0.0";
}

function validateFixture(data: unknown) {
  return getSchemaSet(schemaVersionOf(data)).validate(data);
}

describe("block type dispatch diagnostics", () => {
  it("reports callout extra tone on the callout and omits oneOf noise", async () => {
    const result = validateFixture(
      await loadDocument("invalid/callout-extra-tone-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(
      result.diagnostics.some((d) => d.location?.path === "/blocks/0")
    ).toBe(true);
    for (const item of result.diagnostics) {
      expect(item.message).not.toContain("metrics");
      expect(item.message).not.toContain("must be equal to constant");
    }
    const extra = result.diagnostics.find(
      (d) => d.details?.keyword === "additionalProperties"
    );
    expect(extra?.message).toContain("'tone'");
    expect(extra?.details?.schemaPath).toBe(
      "#/$defs/CalloutBlock/additionalProperties"
    );
    expect(extra?.details?.additionalProperty).toBe("tone");
  });

  it("collapses missing codeDiff payload into one diagnostic", async () => {
    const result = validateFixture(
      await loadDocument("invalid/codediff-missing-payload-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    const blockErrors = result.diagnostics.filter(
      (d) => d.location?.path === "/blocks/0"
    );
    expect(blockErrors).toHaveLength(1);
    expect(blockErrors[0]?.message).toBe(
      "must have property 'unified' or properties 'before' and 'after'"
    );
    expect(blockErrors[0]?.details?.keyword).toBe("oneOf");
    expect(blockErrors[0]?.details?.schemaPath).toBe(
      "#/$defs/CodeDiffBlock/oneOf"
    );
  });

  it("reports nested callout extra tone under children and not on the parent section", async () => {
    const result = validateFixture(
      await loadDocument("invalid/nested-callout-extra-tone-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    const shapeErrors = result.diagnostics.filter((d) =>
      d.location?.path?.includes("/children/")
    );
    expect(shapeErrors.length).toBeGreaterThan(0);
    expect(
      result.diagnostics.some(
        (d) =>
          d.location?.path === "/blocks/0" &&
          d.details?.keyword === "additionalProperties"
      )
    ).toBe(false);
  });

  it("reports only unknown block type on the block type path", async () => {
    const result = validateFixture(
      await loadDocument("invalid/unknown-block-type-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]?.location?.path).toBe("/blocks/0/type");
    expect(result.diagnostics[0]?.message).toBe("unknown block type");
  });

  it("reports only missing type on the block path", async () => {
    const result = validateFixture(
      await loadDocument("invalid/missing-block-type-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]?.location?.path).toBe("/blocks/0");
    expect(result.diagnostics[0]?.message).toBe(
      "must have required property 'type'"
    );
  });

  it("reports missing @id on the block without metrics noise", async () => {
    const result = validateFixture(
      await loadDocument("invalid/missing-at-id-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(
      result.diagnostics.some(
        (d) =>
          d.location?.path === "/blocks/0" &&
          d.message === "must have required property '@id'"
      )
    ).toBe(true);
    for (const item of result.diagnostics) {
      expect(item.message).not.toContain("metrics");
    }
  });

  it("accepts an in-memory 1.1.0 document that contains fileTree", () => {
    const result = getSchemaSet("1.1.0").validate({
      schemaVersion: "1.1.0",
      meta: {
        title: "File tree",
        kind: "generic",
        createdAt: "2026-09-14T12:00:00.000Z",
      },
      i18n: { locale: "en" },
      blocks: [
        {
          type: "fileTree",
          "@id": "filetree01",
          root: {
            "@id": "filetreero",
            name: "src",
            children: [{ "@id": "filetreech", name: "index.ts" }],
          },
        },
      ],
    });
    expect(result.ok).toBe(true);
  });

  it("keeps baseline ok for existing schema fixtures", async () => {
    for (const [rel, expectedOk] of Object.entries(BASELINE_OK)) {
      const result = validateFixture(await loadDocument(rel));
      expect(result.ok, rel).toBe(expectedOk);
    }
  });
});
