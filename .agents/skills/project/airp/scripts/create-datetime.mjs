#!/usr/bin/env node
/**
 * Print a wall-clock stamp for agent naming (scratch slugs, etc.).
 *
 * Wall time and UTC offset are both relative to `--tz` (IANA; default = host local).
 * Do not hand-write clock digits; prefer this script.
 *
 * Usage:
 *   node scripts/create-datetime.mjs [--format MASK] [--tz IANA]
 *
 * Options:
 *   --format  Mask string (default YYYYMMDD). Tokens replaced longest-first;
 *             everything else is literal. Tokens: YYYY MM DD HH mm ss X XX XXX.
 *   --tz      IANA time zone (default: host local via Intl). Not a fixed offset like +08:00.
 *   -h, --help  Full usage on stderr; exit 0.
 *
 * Examples:
 *   node scripts/create-datetime.mjs
 *   node scripts/create-datetime.mjs --format YYYYMMDD
 *   node scripts/create-datetime.mjs --format YYYYMMDDHHmmss
 *   node scripts/create-datetime.mjs --format YYYYMMDD-HHmm
 *   node scripts/create-datetime.mjs --format YYYY-MM-DDTHH:mm:ssXXX
 *   # → 2026-12-18T19:55:01+08:00 (when host tz is Asia/Shanghai)
 *
 * For the full token table and rules, run with --help.
 */

import process from "node:process";
import { parseArgs } from "node:util";

const FALLBACK_TZ = "Asia/Shanghai";
const DEFAULT_FORMAT = "YYYYMMDD";
/** Mask tokens, longest first so XX/XXX are not eaten by X, etc. */
const MASK_TOKENS = ["YYYY", "XXX", "XX", "X", "MM", "DD", "HH", "mm", "ss"];
const OFFSET_PATTERN = /^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/i;
const UNDECLARED_STAMP_LETTER_RE = /[YMDHmsX]/;
const REQUIRED_ZONE_KEYS = [
  "year",
  "month",
  "day",
  "hour",
  "minute",
  "second",
  "timeZoneName",
];

/**
 * @returns {string}
 */
function resolveHostTimeZone() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (typeof tz !== "string" || tz.length === 0) {
    return FALLBACK_TZ;
  }
  return tz;
}

const DEFAULT_TZ = resolveHostTimeZone();

/**
 * @param {number} value
 * @returns {string}
 */
function pad2(value) {
  return String(value).padStart(2, "0");
}

/**
 * @param {Intl.DateTimeFormatPart[]} parts
 * @param {string} timeZone
 * @returns {Record<string, string>}
 */
function collectZoneMap(parts, timeZone) {
  /** @type {Record<string, string>} */
  const map = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }
  for (const key of REQUIRED_ZONE_KEYS) {
    if (map[key] === undefined) {
      throw new Error(
        `Invalid --tz ${JSON.stringify(timeZone)} (missing ${key})`
      );
    }
  }
  return map;
}

/**
 * @param {string} timeZoneName
 * @param {string} timeZone
 * @returns {{ sign: "+" | "-"; hours: number; minutes: number }}
 */
function parseOffset(timeZoneName, timeZone) {
  const offsetMatch = OFFSET_PATTERN.exec(timeZoneName);
  if (offsetMatch === null) {
    throw new Error(
      `Invalid --tz ${JSON.stringify(timeZone)} (unparsed offset ${JSON.stringify(timeZoneName)})`
    );
  }
  const sign = offsetMatch[1] === "-" ? "-" : "+";
  const hours = Number(offsetMatch[2]);
  const minutes = offsetMatch[3] === undefined ? 0 : Number(offsetMatch[3]);
  return { sign, hours, minutes };
}

/**
 * Format wall fields and UTC offset for `timeZone` at `date` in one Intl call.
 * Throws if the zone is invalid or the engine falls back so the result is untrustworthy.
 *
 * @param {Date} date
 * @param {string} timeZone
 * @returns {{
 *   year: string;
 *   month: string;
 *   day: string;
 *   hour: string;
 *   minute: string;
 *   second: string;
 *   offset: { sign: "+" | "-"; hours: number; minutes: number };
 * }}
 */
function zoneParts(date, timeZone) {
  /** @type {Intl.DateTimeFormat} */
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    throw new Error(`Invalid --tz ${JSON.stringify(timeZone)}`);
  }

  // IANA aliases may canonicalize (e.g. Asia/Kolkata → Asia/Calcutta); that is fine.
  // Invalid zones throw above in modern engines — do not silently use the host zone.

  const map = collectZoneMap(formatter.formatToParts(date), timeZone);
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour,
    minute: map.minute,
    second: map.second,
    offset: parseOffset(map.timeZoneName, timeZone),
  };
}

/**
 * Format offset tokens. Non-zero minutes for X use the same shape as XXX.
 *
 * @param {{ sign: "+" | "-"; hours: number; minutes: number }} offset
 * @param {"X" | "XX" | "XXX"} token
 * @returns {string}
 */
function formatOffset(offset, token) {
  const { sign, hours, minutes } = offset;
  const hh = pad2(hours);
  const mm = pad2(minutes);
  if (token === "XXX") {
    return `${sign}${hh}:${mm}`;
  }
  if (token === "XX") {
    return `${sign}${hh}${mm}`;
  }
  // X: ±HH when minutes are zero; otherwise same as XXX so minutes are not dropped.
  if (minutes === 0) {
    return `${sign}${hh}`;
  }
  return `${sign}${hh}:${mm}`;
}

/**
 * @param {string} mask
 * @param {{
 *   year: string;
 *   month: string;
 *   day: string;
 *   hour: string;
 *   minute: string;
 *   second: string;
 *   offset: { sign: "+" | "-"; hours: number; minutes: number };
 * }} zone
 * @returns {string}
 */
function applyMask(mask, zone) {
  /** @type {Record<string, string>} */
  const values = {
    YYYY: zone.year,
    MM: zone.month,
    DD: zone.day,
    HH: zone.hour,
    mm: zone.minute,
    ss: zone.second,
    X: formatOffset(zone.offset, "X"),
    XX: formatOffset(zone.offset, "XX"),
    XXX: formatOffset(zone.offset, "XXX"),
  };

  let result = "";
  let i = 0;
  while (i < mask.length) {
    let matched = false;
    for (const token of MASK_TOKENS) {
      if (mask.startsWith(token, i)) {
        result += values[token];
        i += token.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      result += mask[i];
      i += 1;
    }
  }
  return result;
}

/**
 * Validate mask: after longest-first token replacement with placeholders,
 * no leftover Y/M/D/H/m/s/X runs that look like undeclared stamp letters.
 *
 * @param {string} mask
 */
function assertValidMask(mask) {
  if (mask.length === 0) {
    throw new Error("Empty --format");
  }
  let scanned = mask;
  for (const token of MASK_TOKENS) {
    scanned = scanned.split(token).join("\0");
  }
  if (UNDECLARED_STAMP_LETTER_RE.test(scanned)) {
    throw new Error(`Unknown or malformed --format ${JSON.stringify(mask)}`);
  }
}

function printUsage() {
  process.stderr.write(
    [
      "Usage: node scripts/create-datetime.mjs [--format MASK] [--tz IANA]",
      "",
      "Print a wall-clock stamp for agent naming. Wall time and UTC offset are both",
      "relative to --tz. Do not hand-write clock digits.",
      "",
      "Options:",
      `  --format MASK   Mask string (default ${DEFAULT_FORMAT}).`,
      `  --tz IANA       IANA time zone name (default: host local, currently ${DEFAULT_TZ}).`,
      "                  Do not pass fixed offsets like +08:00; only IANA names.",
      "  -h, --help      Print this help on stderr and exit 0.",
      "",
      "Mask tokens (replaced longest-first; all other characters are literals):",
      "  YYYY  year          e.g. 2026",
      "  MM    month         e.g. 12",
      "  DD    day           e.g. 18",
      "  HH    hour (h23)    e.g. 19",
      "  mm    minute        e.g. 55",
      "  ss    second        e.g. 01",
      "  XXX   offset ±HH:mm e.g. +08:00",
      "  XX    offset ±HHmm  e.g. +0800",
      "  X     offset ±HH    e.g. +08; if minutes != 0, same shape as XXX (e.g. +08:30)",
      "",
      "There is no token for writing the IANA name into the mask; pass --tz separately.",
      "Escapes are not supported.",
      "",
      "Examples:",
      "  node scripts/create-datetime.mjs",
      `  # → 20261218  (default format YYYYMMDD, tz = host local / ${DEFAULT_TZ})`,
      "",
      "  node scripts/create-datetime.mjs --format YYYYMMDDHHmmss",
      "  # → 20261218195501",
      "",
      "  node scripts/create-datetime.mjs --format YYYYMMDD-HHmm",
      "  # → 20261218-1955",
      "",
      "  node scripts/create-datetime.mjs --format YYYY-MM-DDTHH:mm:ssXXX",
      "  # → 2026-12-18T19:55:01+08:00",
      "",
    ].join("\n")
  );
}

/** @type {{ format?: string; tz?: string; help?: boolean }} */
let values;
try {
  ({ values } = parseArgs({
    options: {
      format: { type: "string", default: DEFAULT_FORMAT },
      tz: { type: "string", default: DEFAULT_TZ },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
    allowPositionals: false,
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

const format = values.format ?? DEFAULT_FORMAT;
const tz = values.tz ?? DEFAULT_TZ;

try {
  assertValidMask(format);
  const stamp = applyMask(format, zoneParts(new Date(), tz));
  process.stdout.write(`${stamp}\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  printUsage();
  process.exit(1);
}
