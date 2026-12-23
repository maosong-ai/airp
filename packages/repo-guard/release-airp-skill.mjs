#!/usr/bin/env node
/**
 * Generate /airp skill schema copies from the protocol SSOT.
 *
 * Usage:
 *   node release-airp-skill.mjs
 *   node release-airp-skill.mjs --check
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { ROOT } from "./repo-root.mjs";

export const PROTOCOL_SCHEMA_PATH = path.join(
  ROOT,
  "packages/protocol/src/schemas/1.1.0/document.schema.json"
);
export const SKILL_SCHEMAS_DIR = path.join(
  ROOT,
  ".agents/skills/project/airp/schemas"
);
export const PROTOCOL_COPY_PATH = path.join(
  SKILL_SCHEMAS_DIR,
  "protocol.schema.json"
);
export const COMPACT_SCHEMA_PATH = path.join(
  SKILL_SCHEMAS_DIR,
  "compact.schema.json"
);
export const LEGACY_DOCUMENT_SCHEMA_PATH = path.join(
  SKILL_SCHEMAS_DIR,
  "document.schema.json"
);

const META_STAMP_KEYS = ["createdAt", "createdBy", "updatedAt", "updatedBy"];

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * @param {Record<string, unknown>} record
 * @param {string[]} keys
 * @returns {Record<string, unknown>}
 */
function omitKeys(record, keys) {
  const skip = new Set(keys);
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [key, value] of Object.entries(record)) {
    if (!skip.has(key)) {
      out[key] = value;
    }
  }
  return out;
}

/**
 * @param {unknown} node
 */
function stripAtId(node) {
  if (Array.isArray(node)) {
    for (const item of node) {
      stripAtId(item);
    }
    return;
  }
  if (!isRecord(node)) {
    return;
  }
  if (isRecord(node.properties)) {
    node.properties = omitKeys(node.properties, ["@id"]);
  }
  if (Array.isArray(node.required)) {
    node.required = node.required.filter((key) => key !== "@id");
  }
  for (const value of Object.values(node)) {
    stripAtId(value);
  }
}

/**
 * @param {unknown} schema
 * @returns {unknown}
 */
export function toCompactSchema(schema) {
  const parsed = structuredClone(schema);
  if (!isRecord(parsed)) {
    throw new Error("protocol schema must be a JSON object");
  }
  const clone = omitKeys(parsed, ["$id"]);
  stripAtId(clone);
  if (isRecord(clone.properties)) {
    clone.properties = omitKeys(clone.properties, ["schemaVersion"]);
  }
  if (Array.isArray(clone.required)) {
    clone.required = clone.required.filter((key) => key !== "schemaVersion");
  }
  if (isRecord(clone.$defs)) {
    clone.$defs = omitKeys(clone.$defs, ["AtId"]);
    const meta = clone.$defs.DocumentMeta;
    if (isRecord(meta)) {
      if (isRecord(meta.properties)) {
        meta.properties = omitKeys(meta.properties, META_STAMP_KEYS);
      }
      if (Array.isArray(meta.required)) {
        meta.required = meta.required.filter((key) => key !== "createdAt");
      }
    }
  }
  return clone;
}

/**
 * @param {string} protocolText
 * @returns {{ protocolCopy: string; compactText: string }}
 */
export function buildSkillSchemas(protocolText) {
  const parsed = JSON.parse(protocolText);
  return {
    protocolCopy: protocolText,
    compactText: `${JSON.stringify(toCompactSchema(parsed))}\n`,
  };
}

/**
 * @returns {string[]}
 */
export function collectSkillSchemaCheckErrors() {
  /** @type {string[]} */
  const errors = [];
  if (!existsSync(PROTOCOL_SCHEMA_PATH)) {
    errors.push(`missing protocol SSOT: ${PROTOCOL_SCHEMA_PATH}`);
    return errors;
  }
  const protocolText = readFileSync(PROTOCOL_SCHEMA_PATH, "utf8");
  const built = buildSkillSchemas(protocolText);

  if (!existsSync(PROTOCOL_COPY_PATH)) {
    errors.push("missing skill protocol.schema.json");
  } else if (readFileSync(PROTOCOL_COPY_PATH, "utf8") !== built.protocolCopy) {
    errors.push("protocol.schema.json is not a byte-for-byte protocol copy");
  }

  if (!existsSync(COMPACT_SCHEMA_PATH)) {
    errors.push("missing skill compact.schema.json");
  } else if (readFileSync(COMPACT_SCHEMA_PATH, "utf8") !== built.compactText) {
    errors.push("compact.schema.json does not match generated compact schema");
  }

  if (existsSync(LEGACY_DOCUMENT_SCHEMA_PATH)) {
    errors.push("legacy schemas/document.schema.json must be deleted");
  }

  return errors;
}

function writeSkillSchemas() {
  const protocolText = readFileSync(PROTOCOL_SCHEMA_PATH, "utf8");
  const built = buildSkillSchemas(protocolText);
  mkdirSync(SKILL_SCHEMAS_DIR, { recursive: true });
  writeFileSync(PROTOCOL_COPY_PATH, built.protocolCopy);
  writeFileSync(COMPACT_SCHEMA_PATH, built.compactText);
  if (existsSync(LEGACY_DOCUMENT_SCHEMA_PATH)) {
    unlinkSync(LEGACY_DOCUMENT_SCHEMA_PATH);
  }
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const checkOnly = process.argv.includes("--check");
  if (checkOnly) {
    const errors = collectSkillSchemaCheckErrors();
    if (errors.length > 0) {
      console.error("[release-airp-skill] check failed:");
      for (const error of errors) {
        console.error(`  - ${error}`);
      }
      process.exit(1);
    }
    console.log("[release-airp-skill] OK");
    process.exit(0);
  }
  writeSkillSchemas();
  console.log(
    "[release-airp-skill] wrote protocol.schema.json and compact.schema.json"
  );
}
