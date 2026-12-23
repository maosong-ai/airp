#!/usr/bin/env node
/**
 * Stamp a work copy, validate with npx @airp/validate-cli, then write the official file.
 *
 * Run from the skill root (the directory that contains SKILL.md).
 * Relative input paths resolve from the project root; absolute paths are used as-is.
 * The stamped temp file is written next to the work copy.
 *
 * On success: official file is written, work copy and stamped temp are removed,
 * and validator stdout includes `OK  validate`.
 * On validation failure: the official file is left unchanged and the work copy is kept.
 * Stamp fields (`schemaVersion`, `@id`, createdAt / createdBy / updatedAt / updatedBy)
 * are script-owned. An existing official file must use this skill's Schema Version.
 *
 * Usage:
 *   node scripts/finish-airp.mjs <airpwork.json> <path/to/file.airp.json>
 *
 * Options:
 *   -h, --help  Full usage on stderr; exit 0.
 *
 * Examples:
 *   node scripts/finish-airp.mjs .tmp/airp/20261222190506.airpwork.json .docs/airp/20261222-topic.airp.json
 *
 * For the full argument table and rules, run with --help.
 */

import { spawnSync } from "node:child_process";
import { randomInt } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  assertDocumentSchemaVersion,
  readSkillSchemaVersion,
} from "./skill-schema-version.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(SCRIPT_DIR, "..");
const PROJECT_ROOT = path.resolve(SKILL_ROOT, "../../../..");
const PROTOCOL_SCHEMA_PATH = path.join(
  SKILL_ROOT,
  "schemas/protocol.schema.json"
);
const WORK_NAME_RE = /^(\d{14})\.airpwork\.json$/;
const FILENAME_TIMESTAMP_RE = /^\d{14}$/;
const META_TIMESTAMP_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const WORK_STAMP_FORMAT = "YYYYMMDDHHmmss";
const JSON_POSITION_RE = /position\s+(\d+)/i;
const STAMP_PATH_RE =
  /\/schemaVersion\b|\/@id\b|\/meta\/(?:createdAt|createdBy|updatedAt|updatedBy)\b/;
const ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
const ID_LENGTH = 10;
const PARSE_SNIPPET_RADIUS = 40;

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * @param {string} message
 * @returns {never}
 */
function fail(message) {
  console.error(message);
  process.exit(1);
}

function printUsage() {
  process.stderr.write(
    [
      "Usage: node scripts/finish-airp.mjs <airpwork.json> <path/to/file.airp.json>",
      "",
      "Stamp a work copy, validate it, then write the official *.airp.json.",
      "Run from the skill root. Relative paths resolve from the project root;",
      "absolute paths are used as-is.",
      "",
      "Arguments:",
      "  airpwork.json           Work-copy path printed by prepare-airp.mjs.",
      "  path/to/file.airp.json  Official output path (create) or the existing official path (update).",
      "",
      "On success, validator stdout includes `OK  validate`. The official file is",
      "written; the work copy and the stamped temp next to it are removed.",
      "On validation failure, the official file is left unchanged and the work copy is kept.",
      "",
      "Stamp fields (schemaVersion, @id, createdAt, createdBy, updatedAt, updatedBy)",
      "are script-owned. Do not hand-write them on the work copy. Failures in those",
      "fields are script defects.",
      "",
      "If the official file already exists, it must use this skill's Schema Version.",
      "A mismatch exits 1 and leaves the official file unchanged.",
      "",
      "Options:",
      "  -h, --help      Print this help on stderr and exit 0.",
      "",
      "Examples:",
      "  node scripts/finish-airp.mjs .tmp/airp/20261222190506.airpwork.json .docs/airp/20261222-topic.airp.json",
      "  # create: writes the official file and prints OK  validate",
      "",
      "  node scripts/finish-airp.mjs .tmp/airp/20261222190506.airpwork.json .docs/airp/existing.airp.json",
      "  # update: keeps original createdAt / createdBy",
      "",
    ].join("\n")
  );
}

/**
 * @param {string} input
 * @returns {string}
 */
function resolveUserPath(input) {
  if (path.isAbsolute(input)) {
    return input;
  }
  return path.resolve(PROJECT_ROOT, input);
}

/**
 * @param {string} format
 * @returns {string}
 */
function readDatetime(format) {
  const script = path.join(SKILL_ROOT, "scripts/create-datetime.mjs");
  const result = spawnSync(process.execPath, [script, "--format", format], {
    encoding: "utf8",
  });
  if (result.status !== 0) {
    fail("create-datetime.mjs failed");
  }
  return result.stdout.trim();
}

/**
 * @param {string} key
 * @returns {string}
 */
function gitConfig(key) {
  const result = spawnSync("git", ["config", key], {
    encoding: "utf8",
    cwd: PROJECT_ROOT,
  });
  if (result.status !== 0) {
    return "";
  }
  return result.stdout.trim();
}

/**
 * @returns {string}
 */
function resolveAuthor() {
  const name = gitConfig("user.name");
  const email = gitConfig("user.email");
  if (name && email) {
    return `${name} <${email}>`;
  }
  if (name) {
    return name;
  }
  return os.userInfo().username;
}

/**
 * @param {string} text
 * @param {string} label
 * @returns {unknown}
 */
function parseJson(text, label) {
  try {
    return JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const match = JSON_POSITION_RE.exec(message);
    const offset = match ? Number(match[1]) : 0;
    const start = Math.max(0, offset - PARSE_SNIPPET_RADIUS);
    const snippet = text.slice(start, offset + PARSE_SNIPPET_RADIUS);
    console.error(`${label}: JSON parse failed at offset ${offset}`);
    console.error(snippet);
    process.exit(1);
  }
}

/**
 * @param {unknown} schema
 * @param {Record<string, unknown>} root
 * @returns {unknown}
 */
function resolveRef(schema, root) {
  let current = schema;
  const seen = new Set();
  while (isRecord(current) && typeof current.$ref === "string") {
    if (seen.has(current.$ref)) {
      break;
    }
    seen.add(current.$ref);
    const prefix = "#/$defs/";
    if (!current.$ref.startsWith(prefix) || !isRecord(root.$defs)) {
      break;
    }
    current = root.$defs[current.$ref.slice(prefix.length)];
  }
  return current;
}

/**
 * @param {unknown} schema
 * @param {Record<string, unknown>} root
 * @returns {unknown}
 */
function mergeAllOf(schema, root) {
  const resolved = resolveRef(schema, root);
  if (!(isRecord(resolved) && Array.isArray(resolved.allOf))) {
    return resolved;
  }
  /** @type {Record<string, unknown>} */
  const merged = {
    type: "object",
    properties: {},
    required: [],
  };
  for (const part of resolved.allOf) {
    const piece = mergeAllOf(part, root);
    if (!isRecord(piece)) {
      continue;
    }
    if (isRecord(piece.properties) && isRecord(merged.properties)) {
      Object.assign(merged.properties, piece.properties);
    }
    if (Array.isArray(piece.required) && Array.isArray(merged.required)) {
      merged.required.push(...piece.required);
    }
    if (piece.items !== undefined) {
      merged.items = piece.items;
    }
    if (piece.additionalProperties !== undefined) {
      merged.additionalProperties = piece.additionalProperties;
    }
    if (piece.oneOf !== undefined) {
      merged.oneOf = piece.oneOf;
    }
    if (piece.discriminator !== undefined) {
      merged.discriminator = piece.discriminator;
    }
  }
  return merged;
}

/**
 * @param {Record<string, unknown>} schema
 * @returns {boolean}
 */
function shouldDispatchOneOf(schema) {
  if (schema.discriminator) {
    return true;
  }
  if (!Array.isArray(schema.oneOf)) {
    return false;
  }
  return schema.oneOf.every(
    (branch) =>
      isRecord(branch) &&
      (typeof branch.$ref === "string" ||
        isRecord(branch.properties) ||
        Array.isArray(branch.allOf))
  );
}

/**
 * @param {unknown} schema
 * @param {unknown} value
 * @param {Record<string, unknown>} root
 * @returns {unknown}
 */
function selectOneOf(schema, value, root) {
  if (!(isRecord(schema) && Array.isArray(schema.oneOf) && isRecord(value))) {
    return schema;
  }
  const discriminator = isRecord(schema.discriminator)
    ? schema.discriminator.propertyName
    : "type";
  const propertyName = typeof discriminator === "string" ? discriminator : "type";
  const actual = value[propertyName];
  for (const branch of schema.oneOf) {
    const merged = effectiveSchema(branch, value, root);
    if (!isRecord(merged) || !isRecord(merged.properties)) {
      continue;
    }
    const typeSchema = resolveRef(merged.properties[propertyName], root);
    if (isRecord(typeSchema) && typeSchema.const === actual) {
      return merged;
    }
  }
  return schema;
}

/**
 * @param {unknown} schema
 * @param {unknown} value
 * @param {Record<string, unknown>} root
 * @returns {unknown}
 */
function effectiveSchema(schema, value, root) {
  let current = mergeAllOf(schema, root);
  if (isRecord(current) && shouldDispatchOneOf(current)) {
    current = selectOneOf(current, value, root);
    current = mergeAllOf(current, root);
  }
  return current;
}

/**
 * @param {Set<string>} used
 * @returns {string}
 */
function nextId(used) {
  while (true) {
    let id = "";
    for (let i = 0; i < ID_LENGTH; i += 1) {
      id += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
    }
    if (!used.has(id)) {
      used.add(id);
      return id;
    }
  }
}

/**
 * @param {Record<string, unknown>} schema
 * @returns {boolean}
 */
function schemaNeedsId(schema) {
  if (isRecord(schema.properties) && schema.properties["@id"] !== undefined) {
    return true;
  }
  return Array.isArray(schema.required) && schema.required.includes("@id");
}

/**
 * @param {unknown} value
 * @param {unknown} schema
 * @param {Record<string, unknown>} root
 * @param {Set<string>} used
 * @returns {unknown}
 */
function stampValue(value, schema, root, used) {
  const effective = effectiveSchema(schema, value, root);
  if (Array.isArray(value)) {
    if (!(isRecord(effective) && effective.items !== undefined)) {
      return value;
    }
    return value.map((item) => stampValue(item, effective.items, root, used));
  }
  if (!(isRecord(value) && isRecord(effective))) {
    return value;
  }

  /** @type {Record<string, unknown>} */
  const out = {};
  if (schemaNeedsId(effective)) {
    out["@id"] = nextId(used);
  }

  const properties = isRecord(effective.properties) ? effective.properties : {};
  for (const [key, child] of Object.entries(value)) {
    if (key === "@id") {
      continue;
    }
    if (properties[key] !== undefined) {
      out[key] = stampValue(child, properties[key], root, used);
      continue;
    }
    if (isRecord(effective.additionalProperties)) {
      out[key] = stampValue(child, effective.additionalProperties, root, used);
      continue;
    }
    out[key] = child;
  }
  return out;
}

/**
 * @param {Record<string, unknown>} document
 */
function stripStampFields(document) {
  delete document.schemaVersion;
  if (!isRecord(document.meta)) {
    return;
  }
  delete document.meta.createdAt;
  delete document.meta.createdBy;
  delete document.meta.updatedAt;
  delete document.meta.updatedBy;
}

/**
 * @param {string} officialAbs
 * @param {string} officialArg
 * @param {string} skillSchemaVersion
 * @returns {{ createdAt: string; createdBy: string } | null}
 */
function readCreatedStamp(officialAbs, officialArg, skillSchemaVersion) {
  if (!existsSync(officialAbs)) {
    return null;
  }
  const parsed = parseJson(readFileSync(officialAbs, "utf8"), officialAbs);
  try {
    assertDocumentSchemaVersion(
      parsed,
      skillSchemaVersion,
      `official file ${officialArg}`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail(message);
  }
  if (!(isRecord(parsed) && isRecord(parsed.meta))) {
    fail("official file is missing meta");
  }
  const createdAt = parsed.meta.createdAt;
  const createdBy = parsed.meta.createdBy;
  if (typeof createdAt !== "string" || typeof createdBy !== "string") {
    fail("official file is missing createdAt or createdBy");
  }
  return { createdAt, createdBy };
}

/**
 * @param {string} stampedAbs
 * @returns {{ status: number | null; stdout: string; stderr: string }}
 */
function runValidate(stampedAbs) {
  const result = spawnSync(
    "npx",
    ["--yes", "@airp/validate-cli", "--input", stampedAbs],
    {
      encoding: "utf8",
      cwd: PROJECT_ROOT,
      env: process.env,
    }
  );
  if (result.error) {
    fail(`failed to run npx @airp/validate-cli: ${result.error.message}`);
  }
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

/** @type {{ help?: boolean }} */
let values;
/** @type {string[]} */
let positionals;
try {
  ({ values, positionals } = parseArgs({
    options: {
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
    allowPositionals: true,
  }));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  printUsage();
  process.exit(1);
}

if (values.help) {
  printUsage();
  process.exit(0);
}

if (positionals.length !== 2) {
  process.stderr.write("expected <airpwork.json> <path/to/file.airp.json>\n");
  printUsage();
  process.exit(1);
}

const workArg = positionals[0];
const officialArg = positionals[1];
if (!(workArg && officialArg)) {
  process.stderr.write("expected <airpwork.json> <path/to/file.airp.json>\n");
  printUsage();
  process.exit(1);
}

const workAbs = resolveUserPath(workArg);
const officialAbs = resolveUserPath(officialArg);
if (!existsSync(workAbs)) {
  fail(`work copy not found: ${workArg}`);
}

const workText = readFileSync(workAbs, "utf8");
const workParsed = parseJson(workText, workArg);
if (!isRecord(workParsed)) {
  fail("work copy must be a JSON object");
}

let skillSchemaVersion;
try {
  skillSchemaVersion = readSkillSchemaVersion(SKILL_ROOT);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  fail(message);
}

const protocolSchema = parseJson(
  readFileSync(PROTOCOL_SCHEMA_PATH, "utf8"),
  PROTOCOL_SCHEMA_PATH
);
if (!isRecord(protocolSchema)) {
  fail("protocol.schema.json must be a JSON object");
}

stripStampFields(workParsed);
const document = { schemaVersion: skillSchemaVersion, ...workParsed };
const stamped = stampValue(document, protocolSchema, protocolSchema, new Set());
if (!isRecord(stamped)) {
  fail("stamped document must be a JSON object");
}
if (!isRecord(stamped.meta)) {
  stamped.meta = {};
}

const now = new Date().toISOString();
if (!META_TIMESTAMP_RE.test(now)) {
  fail(`invalid meta timestamp: ${now}`);
}
const author = resolveAuthor();
const created = readCreatedStamp(officialAbs, officialArg, skillSchemaVersion);
stamped.meta.createdAt = created?.createdAt ?? now;
stamped.meta.createdBy = created?.createdBy ?? author;
stamped.meta.updatedAt = now;
stamped.meta.updatedBy = author;

const workBase = path.basename(workAbs);
const workNameMatch = WORK_NAME_RE.exec(workBase);
let fileStamp = workNameMatch?.[1];
if (!fileStamp) {
  fileStamp = readDatetime(WORK_STAMP_FORMAT);
}
if (!FILENAME_TIMESTAMP_RE.test(fileStamp)) {
  fail(`invalid filename timestamp: ${fileStamp}`);
}

const stampedDir = path.dirname(workAbs);
mkdirSync(stampedDir, { recursive: true });
const stampedAbs = path.join(stampedDir, `${fileStamp}.airpstamped.json`);
writeFileSync(stampedAbs, `${JSON.stringify(stamped, null, 2)}\n`);

const validation = runValidate(stampedAbs);
if (validation.stdout) {
  process.stdout.write(validation.stdout);
}
if (validation.stderr) {
  process.stderr.write(validation.stderr);
}

if (validation.status !== 0) {
  const combined = `${validation.stdout}\n${validation.stderr}`;
  if (STAMP_PATH_RE.test(combined)) {
    console.error(
      "stamp fields failed validation; this is a finish-airp defect, do not edit the work copy for @id or timestamps"
    );
  }
  process.exit(validation.status ?? 1);
}

mkdirSync(path.dirname(officialAbs), { recursive: true });
writeFileSync(officialAbs, `${JSON.stringify(stamped, null, 2)}\n`);
unlinkSync(workAbs);
unlinkSync(stampedAbs);
