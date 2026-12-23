#!/usr/bin/env node
/**
 * Create the work directory and print a work-copy path.
 *
 * Run from the skill root (the directory that contains SKILL.md).
 * Relative input paths resolve from the project root; absolute paths are used as-is.
 *
 * No official path: create mode. Mkdir the work dir and print a new
 * `YYYYMMDDHHmmss.airpwork.json` path. The work file is not written yet;
 * write it with write-airpwork.mjs.
 * One official `*.airp.json` path: update mode. The official document must
 * use this skill's Schema Version. Copy business fields into the work file
 * (strip `schemaVersion`, `@id`, and stamp meta fields), then print the path.
 *
 * Usage:
 *   node scripts/prepare-airp.mjs [--work-dir <dir>] [path/to/file.airp.json]
 *
 * Options:
 *   --work-dir  Work directory (default .tmp/airp). Relative to the project root.
 *   -h, --help  Full usage on stderr; exit 0.
 *
 * Examples:
 *   node scripts/prepare-airp.mjs
 *   node scripts/prepare-airp.mjs .docs/airp/existing.airp.json
 *   node scripts/prepare-airp.mjs --work-dir .tmp/custom
 *   node scripts/prepare-airp.mjs --work-dir .tmp/custom .docs/airp/existing.airp.json
 *
 * For the full option table and rules, run with --help.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
const DEFAULT_WORK_DIR = ".tmp/airp";
const FILENAME_TIMESTAMP_RE = /^\d{14}$/;
const WORK_STAMP_FORMAT = "YYYYMMDDHHmmss";
const TRAILING_SLASH_RE = /\/+$/;

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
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
 * @param {string} workDir
 * @param {string} fileName
 * @returns {string}
 */
function formatWorkPath(workDir, fileName) {
  if (path.isAbsolute(workDir)) {
    return path.join(workDir, fileName);
  }
  const normalized = workDir
    .replaceAll("\\", "/")
    .replace(TRAILING_SLASH_RE, "");
  if (normalized === "" || normalized === ".") {
    return fileName;
  }
  return `${normalized}/${fileName}`;
}

function printUsage() {
  process.stderr.write(
    [
      "Usage: node scripts/prepare-airp.mjs [--work-dir <dir>] [path/to/file.airp.json]",
      "",
      "Create the work directory and print a work-copy path on stdout.",
      "Run from the skill root. Relative paths resolve from the project root;",
      "absolute paths are used as-is.",
      "",
      "No official path: create mode. Mkdir the work dir. The work file is not",
      "written yet; write business JSON with write-airpwork.mjs.",
      "One official *.airp.json path: update mode. The official document must",
      "use this skill's Schema Version. Copy business fields into the work file,",
      "stripping schemaVersion, @id, and stamp meta fields. A mismatched Schema",
      "Version exits 1 and does not write a work copy.",
      "",
      "Options:",
      `  --work-dir DIR  Work directory (default ${DEFAULT_WORK_DIR}).`,
      "                  Relative to the project root, or an absolute path.",
      "  -h, --help      Print this help on stderr and exit 0.",
      "",
      "Examples:",
      "  node scripts/prepare-airp.mjs",
      "  # → .tmp/airp/YYYYMMDDHHmmss.airpwork.json",
      "",
      "  node scripts/prepare-airp.mjs .docs/airp/existing.airp.json",
      "  # → same shape; work file contains the stripped official document",
      "",
      "  node scripts/prepare-airp.mjs --work-dir .tmp/custom",
      "  # → .tmp/custom/YYYYMMDDHHmmss.airpwork.json",
      "",
      "  node scripts/prepare-airp.mjs --work-dir .tmp/custom .docs/airp/existing.airp.json",
      "",
    ].join("\n")
  );
}

/**
 * @param {string} message
 * @returns {never}
 */
function fail(message) {
  console.error(message);
  process.exit(1);
}

/**
 * @returns {string}
 */
function filenameTimestamp() {
  const script = path.join(SKILL_ROOT, "scripts/create-datetime.mjs");
  const result = spawnSync(
    process.execPath,
    [script, "--format", WORK_STAMP_FORMAT],
    {
      encoding: "utf8",
    }
  );
  if (result.status !== 0) {
    fail("create-datetime.mjs --format YYYYMMDDHHmmss failed");
  }
  const stamp = result.stdout.trim();
  if (!FILENAME_TIMESTAMP_RE.test(stamp)) {
    fail(`invalid filename timestamp: ${stamp}`);
  }
  return stamp;
}

/**
 * @param {unknown} value
 * @returns {unknown}
 */
function stripIds(value) {
  if (Array.isArray(value)) {
    return value.map(stripIds);
  }
  if (!isRecord(value)) {
    return value;
  }
  /** @type {Record<string, unknown>} */
  const out = {};
  for (const [key, child] of Object.entries(value)) {
    if (key === "@id") {
      continue;
    }
    out[key] = stripIds(child);
  }
  return out;
}

/**
 * @param {unknown} document
 * @returns {Record<string, unknown>}
 */
function toWorkCopy(document) {
  if (!isRecord(document)) {
    fail("official document must be a JSON object");
  }
  const copy = stripIds(document);
  if (!isRecord(copy)) {
    fail("official document must be a JSON object");
  }
  delete copy.schemaVersion;
  if (isRecord(copy.meta)) {
    delete copy.meta.createdAt;
    delete copy.meta.createdBy;
    delete copy.meta.updatedAt;
    delete copy.meta.updatedBy;
  }
  return copy;
}

/** @type {{ "work-dir"?: string; help?: boolean }} */
let values;
/** @type {string[]} */
let positionals;
try {
  ({ values, positionals } = parseArgs({
    options: {
      "work-dir": { type: "string", default: DEFAULT_WORK_DIR },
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

if (positionals.length > 1) {
  process.stderr.write("expected at most one official *.airp.json path\n");
  printUsage();
  process.exit(1);
}

const officialArg = positionals[0];
const workDir = values["work-dir"] ?? DEFAULT_WORK_DIR;
if (workDir.length === 0) {
  process.stderr.write("empty --work-dir\n");
  printUsage();
  process.exit(1);
}

const workDirAbs = resolveUserPath(workDir);
mkdirSync(workDirAbs, { recursive: true });
const stamp = filenameTimestamp();
const workRel = formatWorkPath(workDir, `${stamp}.airpwork.json`);
const workAbs = path.join(workDirAbs, `${stamp}.airpwork.json`);

if (officialArg) {
  const officialAbs = resolveUserPath(officialArg);
  if (!existsSync(officialAbs)) {
    fail(`official file not found: ${officialArg}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(officialAbs, "utf8"));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail(`failed to parse official file: ${message}`);
  }
  let skillSchemaVersion;
  try {
    skillSchemaVersion = readSkillSchemaVersion(SKILL_ROOT);
    assertDocumentSchemaVersion(
      parsed,
      skillSchemaVersion,
      `official file ${officialArg}`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail(message);
  }
  writeFileSync(workAbs, `${JSON.stringify(toWorkCopy(parsed))}\n`);
}

console.log(workRel);
