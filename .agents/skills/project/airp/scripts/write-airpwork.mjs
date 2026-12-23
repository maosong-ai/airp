#!/usr/bin/env node
/**
 * Write a work copy from stdin.
 *
 * Run from the skill root (the directory that contains SKILL.md).
 * Relative input paths resolve from the project root; absolute paths are used as-is.
 *
 * Reads one JSON object from stdin, compactifies it, writes compact JSON to
 * the given `*.airpwork.json` path, and exits 0. Pretty-printed or multi-line
 * JSON is accepted. Does not stamp or validate the document.
 *
 * Usage:
 *   node scripts/write-airpwork.mjs <airpwork.json>
 *
 * Options:
 *   -h, --help  Full usage on stderr; exit 0.
 *
 * Examples:
 *   node scripts/write-airpwork.mjs .tmp/airp/20261222190506.airpwork.json <<'AIRPWORK'
 *   {"meta":{"title":"Demo","kind":"generic"},"i18n":{"locale":"zh-CN"},"blocks":[]}
 *   AIRPWORK
 *
 * For the full argument table and rules, run with --help.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(SCRIPT_DIR, "..");
const PROJECT_ROOT = path.resolve(SKILL_ROOT, "../../../..");
const WORK_NAME_RE = /^\d{14}\.airpwork\.json$/;
const JSON_POSITION_RE = /position\s+(\d+)/i;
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
      "Usage: node scripts/write-airpwork.mjs <airpwork.json>",
      "",
      "Read one JSON object from stdin and write it to the work-copy path.",
      "Run from the skill root. Relative paths resolve from the project root;",
      "absolute paths are used as-is.",
      "",
      "Arguments:",
      "  airpwork.json  Work-copy path printed by prepare-airp.mjs.",
      "",
      "The basename must be YYYYMMDDHHmmss.airpwork.json. The parent directory",
      "must already exist. Pretty-printed or multi-line JSON on stdin is accepted.",
      "The file is written as compact JSON plus a trailing newline.",
      "This script does not stamp handles or timestamps and does not validate.",
      "",
      "Options:",
      "  -h, --help      Print this help on stderr and exit 0.",
      "",
      "Examples:",
      "  node scripts/write-airpwork.mjs .tmp/airp/20261222190506.airpwork.json <<'AIRPWORK'",
      '  {"meta":{"title":"Demo","kind":"generic"},"i18n":{"locale":"zh-CN"},"blocks":[]}',
      "  AIRPWORK",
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

if (positionals.length !== 1 || !positionals[0]) {
  process.stderr.write("expected <airpwork.json>\n");
  printUsage();
  process.exit(1);
}

const workArg = positionals[0];
const workAbs = resolveUserPath(workArg);
const workBase = path.basename(workAbs);
if (!WORK_NAME_RE.test(workBase)) {
  fail(`work copy name must be YYYYMMDDHHmmss.airpwork.json: ${workArg}`);
}

const workDirAbs = path.dirname(workAbs);
if (!existsSync(workDirAbs)) {
  fail(`work directory not found: ${workDirAbs}`);
}

if (process.stdin.isTTY) {
  fail("expected work-copy JSON on stdin");
}

const workText = readFileSync(0, "utf8");
if (workText.trim() === "") {
  fail("expected work-copy JSON on stdin");
}

const parsed = parseJson(workText, workArg);
if (!isRecord(parsed)) {
  fail("work copy must be a JSON object");
}

writeFileSync(workAbs, `${JSON.stringify(parsed)}\n`);
