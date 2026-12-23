import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildSkillSchemas,
  COMPACT_SCHEMA_PATH,
  collectSkillSchemaCheckErrors,
  LEGACY_DOCUMENT_SCHEMA_PATH,
  PROTOCOL_COPY_PATH,
  PROTOCOL_SCHEMA_PATH,
  toCompactSchema,
} from "../release-airp-skill.mjs";
import { ROOT } from "../repo-root.mjs";

const RELEASE_SCRIPT = path.join(
  ROOT,
  "packages/repo-guard/release-airp-skill.mjs"
);

describe("toCompactSchema", () => {
  it("drops handles, stamp fields, schemaVersion, AtId, and $id", () => {
    const protocol = JSON.parse(readFileSync(PROTOCOL_SCHEMA_PATH, "utf8")) as {
      $id?: string;
      required: string[];
      properties: Record<string, unknown>;
      $defs: {
        AtId?: unknown;
        DocumentMeta: {
          required: string[];
          properties: Record<string, unknown>;
        };
      };
    };
    const compact = toCompactSchema(protocol) as typeof protocol;
    const compactText = JSON.stringify(compact);

    expect(compact.$id).toBeUndefined();
    expect(compact.$defs.AtId).toBeUndefined();
    expect(compact.required).toEqual(["meta", "i18n", "blocks"]);
    expect(compact.properties.schemaVersion).toBeUndefined();
    expect(compact.$defs.DocumentMeta.required).toEqual(["title", "kind"]);
    expect(compact.$defs.DocumentMeta.properties.createdAt).toBeUndefined();
    expect(compact.$defs.DocumentMeta.properties.updatedAt).toBeUndefined();
    expect(compact.$defs.DocumentMeta.properties.createdBy).toBeUndefined();
    expect(compact.$defs.DocumentMeta.properties.updatedBy).toBeUndefined();
    expect(compactText.includes('"$id"')).toBe(false);
    expect(compactText.includes('"@id"')).toBe(false);
    expect(compactText.includes('"schemaVersion"')).toBe(false);
  });
});

describe("skill schema release", () => {
  it("keeps protocol.schema.json as a byte-for-byte SSOT copy", () => {
    expect(readFileSync(PROTOCOL_COPY_PATH, "utf8")).toBe(
      readFileSync(PROTOCOL_SCHEMA_PATH, "utf8")
    );
  });

  it("writes compact.schema.json as one JSON line", () => {
    const compactText = readFileSync(COMPACT_SCHEMA_PATH, "utf8");
    const protocolText = readFileSync(PROTOCOL_SCHEMA_PATH, "utf8");
    expect(compactText).toBe(buildSkillSchemas(protocolText).compactText);
    expect(compactText.trimEnd().includes("\n")).toBe(false);
    expect(JSON.parse(compactText)).toEqual(
      toCompactSchema(JSON.parse(protocolText))
    );
  });

  it("passes --check and has no legacy document.schema.json", () => {
    expect(existsSync(LEGACY_DOCUMENT_SCHEMA_PATH)).toBe(false);
    expect(collectSkillSchemaCheckErrors()).toEqual([]);
    const result = spawnSync(process.execPath, [RELEASE_SCRIPT, "--check"], {
      encoding: "utf8",
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("[release-airp-skill] OK");
  });
});
