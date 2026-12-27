#!/usr/bin/env node
/**
 * Keep apps/renderer-vscode/README.md as a byte-for-byte copy of README.md.
 *
 * Usage:
 *   node vscode-readme.mjs
 *   node vscode-readme.mjs --check
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { ROOT } from "./repo-root.mjs";

export const SOURCE_README_REL = "README.md";
export const VSCODE_README_REL = "apps/renderer-vscode/README.md";
export const README_DIFFERS_MESSAGE =
  "README.md and apps/renderer-vscode/README.md differ";

/**
 * @param {string} root
 * @param {string} relativePath
 * @returns {string}
 */
function abs(root, relativePath) {
  return path.join(root, relativePath);
}

/**
 * @param {string} [root]
 * @returns {boolean}
 */
function readmeCopiesMatch(root = ROOT) {
  const sourcePath = abs(root, SOURCE_README_REL);
  const copyPath = abs(root, VSCODE_README_REL);
  if (!(existsSync(sourcePath) && existsSync(copyPath))) {
    return false;
  }
  return readFileSync(sourcePath).equals(readFileSync(copyPath));
}

/**
 * @param {string} [root]
 * @returns {string[]}
 */
export function collectVscodeReadmeCheckErrors(root = ROOT) {
  if (readmeCopiesMatch(root)) {
    return [];
  }
  return [README_DIFFERS_MESSAGE];
}

/**
 * Copy the repo-root README onto the VS Code extension listing.
 *
 * @param {string} [root]
 */
export function syncVscodeReadme(root = ROOT) {
  const sourcePath = abs(root, SOURCE_README_REL);
  if (!existsSync(sourcePath)) {
    throw new Error(`missing ${SOURCE_README_REL}`);
  }
  writeFileSync(abs(root, VSCODE_README_REL), readFileSync(sourcePath));
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  if (process.argv.includes("--check")) {
    const errors = collectVscodeReadmeCheckErrors();
    if (errors.length > 0) {
      console.error(`[vscode-readme] check failed: ${README_DIFFERS_MESSAGE}`);
      process.exit(1);
    }
    console.log("[vscode-readme] OK");
    process.exit(0);
  }

  try {
    syncVscodeReadme();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[vscode-readme] ${message}`);
    process.exit(1);
  }
  console.log("[vscode-readme] synced");
}
