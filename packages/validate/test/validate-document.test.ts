import { readFile } from "node:fs/promises";
import { documentPath } from "@airp/test-kit";
import { describe, expect, it } from "vitest";
import { validateDocument } from "../src/index.js";

async function loadDocument(rel: string): Promise<unknown> {
  return JSON.parse(await readFile(documentPath(rel), "utf8"));
}

describe("validateDocument at-id diagnostics", () => {
  it("does not repeat at-id missing when schema already requires @id", async () => {
    const result = await validateDocument(
      await loadDocument("invalid/missing-at-id-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(
      result.diagnostics.some(
        (d) => d.code === "validate.validators.at-id.missing"
      )
    ).toBe(false);
    expect(
      result.diagnostics.some(
        (d) =>
          d.code === "protocol.schema.get-schema-set.validation" &&
          d.message === "must have required property '@id'"
      )
    ).toBe(true);
  });

  it("fails duplicate @id at the at-id stage", async () => {
    const result = await validateDocument(
      await loadDocument("invalid/duplicate-at-id-1.1.0.airp.json")
    );
    expect(result.ok).toBe(false);
    expect(
      result.diagnostics.some(
        (d) =>
          d.code === "validate.validators.at-id.duplicate" &&
          d.stage === "at-id"
      )
    ).toBe(true);
  });

  it("reports schema errors and duplicate @id together", async () => {
    const result = await validateDocument(
      await loadDocument(
        "invalid/callout-extra-tone-and-duplicate-at-id-1.1.0.airp.json"
      )
    );
    expect(result.ok).toBe(false);
    expect(
      result.diagnostics.some(
        (d) => d.code === "protocol.schema.get-schema-set.validation"
      )
    ).toBe(true);
    expect(
      result.diagnostics.some(
        (d) => d.code === "validate.validators.at-id.duplicate"
      )
    ).toBe(true);
  });
});
