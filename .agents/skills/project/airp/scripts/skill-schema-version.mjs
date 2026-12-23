/**
 * Read the Schema Version this skill writes, and reject other documents.
 *
 * The supported version is `schemaVersion.const` in
 * `schemas/protocol.schema.json`. Callers compare exact strings.
 */

import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * @param {string} skillRoot
 * @returns {string}
 */
export function readSkillSchemaVersion(skillRoot) {
  const schemaPath = path.join(skillRoot, "schemas/protocol.schema.json");
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(schemaPath, "utf8"));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`failed to parse protocol.schema.json: ${message}`);
  }
  if (!(isRecord(parsed) && isRecord(parsed.properties))) {
    throw new Error("protocol.schema.json is missing properties.schemaVersion");
  }
  const schemaVersion = parsed.properties.schemaVersion;
  if (!(isRecord(schemaVersion) && typeof schemaVersion.const === "string")) {
    throw new Error("protocol.schema.json is missing schemaVersion const");
  }
  if (schemaVersion.const.length === 0) {
    throw new Error("protocol.schema.json schemaVersion const is empty");
  }
  return schemaVersion.const;
}

/**
 * @param {unknown} document
 * @param {string} supportedVersion
 * @param {string} label
 * @returns {void}
 */
export function assertDocumentSchemaVersion(document, supportedVersion, label) {
  if (!isRecord(document)) {
    throw new Error(`${label} must be a JSON object`);
  }
  const actual = document.schemaVersion;
  if (typeof actual !== "string" || actual.length === 0) {
    throw new Error(
      `${label} is missing schemaVersion; this skill only writes ${supportedVersion}`
    );
  }
  if (actual !== supportedVersion) {
    throw new Error(
      `${label} has schemaVersion ${actual}; this skill only writes ${supportedVersion} and does not migrate documents`
    );
  }
}
