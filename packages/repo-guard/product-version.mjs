#!/usr/bin/env node
/**
 * Keep lockstep product versions in sync with the root package.json.
 *
 * Usage:
 *   node product-version.mjs --check
 *   node product-version.mjs <x.y.z>
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { PROTOCOL_SCHEMA_PATH } from "./release-airp-skill.mjs";
import { ROOT } from "./repo-root.mjs";

const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const PACKAGE_VERSION_RE = /("version"\s*:\s*")([^"]*)(")/;
const PRODUCT_CHROME_RE =
  /(export const AIRP_RENDERER_PRODUCT_VERSION = ")([0-9]+\.[0-9]+\.[0-9]+)(";)/;
const SKILL_DESCRIPTION_RE =
  /(skill )([0-9]+\.[0-9]+\.[0-9]+)( · schema )([0-9]+\.[0-9]+\.[0-9]+)/;
const SCHEMA_VERSION_CONST_RE =
  /"schemaVersion"\s*:\s*\{\s*"const"\s*:\s*"([0-9]+\.[0-9]+\.[0-9]+)"/;

const PRODUCT_CHROME_REL =
  "packages/renderer-target-html/src/shared/product-chrome.ts";
const SKILL_MD_RELS = [
  ".agents/skills/project/airp/SKILL.md",
  ".agents/skills/project/airp-plan/SKILL.md",
  ".agents/skills/project/airp-build/SKILL.md",
  ".agents/skills/project/airp-remember/SKILL.md",
];

/**
 * @param {string} root
 * @param {string} relativePath
 * @returns {string}
 */
function abs(root, relativePath) {
  return path.join(root, relativePath);
}

/**
 * @param {string} root
 * @returns {string[]}
 */
export function listWorkspacePackageJsonPaths(root = ROOT) {
  /** @type {string[]} */
  const paths = [abs(root, "package.json")];
  for (const group of ["packages", "apps"]) {
    const dir = abs(root, group);
    if (!existsSync(dir)) {
      continue;
    }
    for (const name of readdirSync(dir)) {
      const pkgPath = path.join(dir, name, "package.json");
      if (existsSync(pkgPath)) {
        paths.push(pkgPath);
      }
    }
  }
  return paths;
}

/**
 * @param {string} filePath
 * @returns {string | undefined}
 */
function readPackageVersion(filePath) {
  const parsed = JSON.parse(readFileSync(filePath, "utf8"));
  if (
    parsed !== null &&
    typeof parsed === "object" &&
    typeof parsed.version === "string"
  ) {
    return parsed.version;
  }
  return undefined;
}

/**
 * @param {string} root
 * @returns {string}
 */
export function readRootProductVersion(root = ROOT) {
  const version = readPackageVersion(abs(root, "package.json"));
  if (version === undefined || !SEMVER_RE.test(version)) {
    throw new Error("root package.json version must be x.y.z");
  }
  return version;
}

/**
 * @param {string} text
 * @returns {string | undefined}
 */
function readProtocolSchemaVersion(text) {
  const match = SCHEMA_VERSION_CONST_RE.exec(text);
  return match?.[1];
}

/**
 * @param {string} root
 * @returns {string}
 */
function protocolSchemaPathForRoot(root) {
  if (root === ROOT) {
    return PROTOCOL_SCHEMA_PATH;
  }
  return abs(root, "packages/protocol/src/schemas/1.1.0/document.schema.json");
}

/**
 * @param {string} root
 * @param {string} expected
 * @param {string[]} errors
 */
function collectPackageVersionErrors(root, expected, errors) {
  for (const pkgPath of listWorkspacePackageJsonPaths(root)) {
    const rel = path.relative(root, pkgPath).split(path.sep).join("/");
    let version;
    try {
      version = readPackageVersion(pkgPath);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(`${rel}: invalid JSON (${message})`);
      continue;
    }
    if (version === undefined) {
      errors.push(`${rel}: missing version`);
      continue;
    }
    if (version !== expected) {
      errors.push(`${rel}: version ${version} != ${expected}`);
    }
  }
}

/**
 * @param {string} root
 * @param {string} expected
 * @param {string[]} errors
 */
function collectChromeVersionErrors(root, expected, errors) {
  const chromePath = abs(root, PRODUCT_CHROME_REL);
  if (existsSync(chromePath)) {
    const chromeText = readFileSync(chromePath, "utf8");
    const match = PRODUCT_CHROME_RE.exec(chromeText);
    if (!match) {
      errors.push(
        `${PRODUCT_CHROME_REL}: missing AIRP_RENDERER_PRODUCT_VERSION`
      );
    } else if (match[2] !== expected) {
      errors.push(`${PRODUCT_CHROME_REL}: ${match[2]} != ${expected}`);
    }
  } else {
    errors.push(`missing ${PRODUCT_CHROME_REL}`);
  }
}

/**
 * @param {string} root
 * @param {string[]} errors
 * @returns {string | undefined}
 */
function readExpectedSchemaVersion(root, errors) {
  const schemaPath = protocolSchemaPathForRoot(root);
  if (!existsSync(schemaPath)) {
    errors.push(`missing protocol schema: ${schemaPath}`);
    return undefined;
  }
  const schemaVersion = readProtocolSchemaVersion(
    readFileSync(schemaPath, "utf8")
  );
  if (schemaVersion === undefined) {
    errors.push("protocol schema is missing schemaVersion const");
    return undefined;
  }
  return schemaVersion;
}

/**
 * @param {string} root
 * @param {string} skillRel
 * @param {string} expected
 * @param {string | undefined} schemaVersion
 * @param {string[]} errors
 */
function collectOneSkillVersionErrors(
  root,
  skillRel,
  expected,
  schemaVersion,
  errors
) {
  const skillPath = abs(root, skillRel);
  if (!existsSync(skillPath)) {
    errors.push(`missing ${skillRel}`);
    return;
  }
  const skillText = readFileSync(skillPath, "utf8");
  const skillMatch = SKILL_DESCRIPTION_RE.exec(skillText);
  if (!skillMatch) {
    errors.push(
      `${skillRel}: description must contain "skill x.y.z · schema a.b.c"`
    );
    return;
  }
  if (skillMatch[2] !== expected) {
    errors.push(`${skillRel}: skill ${skillMatch[2]} != ${expected}`);
  }
  if (schemaVersion !== undefined && skillMatch[4] !== schemaVersion) {
    errors.push(`${skillRel}: schema ${skillMatch[4]} != ${schemaVersion}`);
  }
}

/**
 * @param {string} root
 * @param {string} expected
 * @param {string[]} errors
 */
function collectSkillVersionErrors(root, expected, errors) {
  const schemaVersion = readExpectedSchemaVersion(root, errors);
  for (const skillRel of SKILL_MD_RELS) {
    collectOneSkillVersionErrors(
      root,
      skillRel,
      expected,
      schemaVersion,
      errors
    );
  }
}

/**
 * @param {string} [root]
 * @returns {string[]}
 */
export function collectProductVersionCheckErrors(root = ROOT) {
  /** @type {string[]} */
  const errors = [];
  let expected;
  try {
    expected = readRootProductVersion(root);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(message);
    return errors;
  }
  collectPackageVersionErrors(root, expected, errors);
  collectChromeVersionErrors(root, expected, errors);
  collectSkillVersionErrors(root, expected, errors);
  return errors;
}

/**
 * @param {string} filePath
 * @param {string} nextVersion
 */
function writePackageVersion(filePath, nextVersion) {
  const text = readFileSync(filePath, "utf8");
  if (!PACKAGE_VERSION_RE.test(text)) {
    throw new Error(`${filePath}: missing version field`);
  }
  PACKAGE_VERSION_RE.lastIndex = 0;
  writeFileSync(
    filePath,
    text.replace(PACKAGE_VERSION_RE, `$1${nextVersion}$3`)
  );
}

/**
 * @param {string} nextVersion
 * @param {string} [root]
 */
export function bumpProductVersion(nextVersion, root = ROOT) {
  if (!SEMVER_RE.test(nextVersion)) {
    throw new Error(`version must be x.y.z, got ${nextVersion}`);
  }

  for (const pkgPath of listWorkspacePackageJsonPaths(root)) {
    writePackageVersion(pkgPath, nextVersion);
  }

  const chromePath = abs(root, PRODUCT_CHROME_REL);
  const chromeText = readFileSync(chromePath, "utf8");
  if (!PRODUCT_CHROME_RE.test(chromeText)) {
    throw new Error(
      `${PRODUCT_CHROME_REL}: missing AIRP_RENDERER_PRODUCT_VERSION`
    );
  }
  PRODUCT_CHROME_RE.lastIndex = 0;
  writeFileSync(
    chromePath,
    chromeText.replace(PRODUCT_CHROME_RE, `$1${nextVersion}$3`)
  );

  for (const skillRel of SKILL_MD_RELS) {
    writeSkillProductVersion(root, skillRel, nextVersion);
  }
}

/**
 * @param {string} root
 * @param {string} skillRel
 * @param {string} nextVersion
 */
function writeSkillProductVersion(root, skillRel, nextVersion) {
  const skillPath = abs(root, skillRel);
  if (!existsSync(skillPath)) {
    throw new Error(`missing ${skillRel}`);
  }
  const skillText = readFileSync(skillPath, "utf8");
  if (!SKILL_DESCRIPTION_RE.test(skillText)) {
    throw new Error(
      `${skillRel}: description must contain "skill x.y.z · schema a.b.c"`
    );
  }
  SKILL_DESCRIPTION_RE.lastIndex = 0;
  writeFileSync(
    skillPath,
    skillText.replace(SKILL_DESCRIPTION_RE, `$1${nextVersion}$3$4`)
  );
}

/**
 * @param {string[]} errors
 */
function reportCheckFailure(errors) {
  console.error("[product-version] check failed:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const args = process.argv.slice(2);
  if (args.includes("--check")) {
    const errors = collectProductVersionCheckErrors();
    if (errors.length > 0) {
      reportCheckFailure(errors);
      process.exit(1);
    }
    console.log("[product-version] OK");
    process.exit(0);
  }

  const nextVersion = args.find((arg) => !arg.startsWith("-"));
  if (nextVersion === undefined) {
    console.error(
      "Usage: node product-version.mjs --check | node product-version.mjs <x.y.z>"
    );
    process.exit(1);
  }

  try {
    bumpProductVersion(nextVersion);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[product-version] ${message}`);
    process.exit(1);
  }

  const errors = collectProductVersionCheckErrors();
  if (errors.length > 0) {
    reportCheckFailure(errors);
    process.exit(1);
  }
  console.log(`[product-version] bumped to ${nextVersion}`);
}
