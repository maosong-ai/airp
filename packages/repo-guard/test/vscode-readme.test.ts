import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "../repo-root.mjs";
import {
  collectVscodeReadmeCheckErrors,
  README_DIFFERS_MESSAGE,
  SOURCE_README_REL,
  syncVscodeReadme,
  VSCODE_README_REL,
} from "../vscode-readme.mjs";

const VSCODE_README_SCRIPT = path.join(
  ROOT,
  "packages/repo-guard/vscode-readme.mjs"
);

/**
 * @param {string} root
 * @param {string} relativePath
 * @param {string} contents
 */
function writeRel(root: string, relativePath: string, contents: string): void {
  const filePath = path.join(root, relativePath);
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, contents);
}

function createFixtureRoot(options?: {
  copyText?: string;
  omitCopy?: boolean;
  sourceText?: string;
}): string {
  const root = mkdtempSync(path.join(tmpdir(), "airp-vscode-readme-"));
  const sourceText = options?.sourceText ?? "# AIRP\n";
  writeRel(root, SOURCE_README_REL, sourceText);
  if (!options?.omitCopy) {
    writeRel(root, VSCODE_README_REL, options?.copyText ?? sourceText);
  }
  return root;
}

describe("vscode readme copy", () => {
  it("passes --check against the current workspace", () => {
    expect(collectVscodeReadmeCheckErrors()).toEqual([]);
    const result = spawnSync(
      process.execPath,
      [VSCODE_README_SCRIPT, "--check"],
      {
        encoding: "utf8",
      }
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("[vscode-readme] OK");
  });

  it("reports only that the copies differ", () => {
    const root = createFixtureRoot({ copyText: "# stale\n" });
    expect(collectVscodeReadmeCheckErrors(root)).toEqual([
      README_DIFFERS_MESSAGE,
    ]);
  });

  it("treats a missing extension README as a mismatch", () => {
    const root = createFixtureRoot({ omitCopy: true });
    expect(collectVscodeReadmeCheckErrors(root)).toEqual([
      README_DIFFERS_MESSAGE,
    ]);
  });

  it("overwrites the extension README with the repo-root copy", () => {
    const root = createFixtureRoot({
      copyText: "# stale\n",
      sourceText: "# AIRP current\n",
    });
    syncVscodeReadme(root);
    expect(readFileSync(path.join(root, VSCODE_README_REL), "utf8")).toBe(
      "# AIRP current\n"
    );
    expect(collectVscodeReadmeCheckErrors(root)).toEqual([]);
  });

  it("wires root check, fix, and extension package scripts", () => {
    const rootPackageJson = JSON.parse(
      readFileSync(path.join(ROOT, "package.json"), "utf8")
    ) as { scripts: Record<string, string> };
    const vscodePackageJson = JSON.parse(
      readFileSync(path.join(ROOT, "apps/renderer-vscode/package.json"), "utf8")
    ) as { scripts: Record<string, string> };

    expect(rootPackageJson.scripts.check).toContain("check-vscode-readme");
    expect(
      rootPackageJson.scripts.fix.startsWith("pnpm sync-vscode-readme")
    ).toBe(true);
    expect(vscodePackageJson.scripts["vscode:prepublish"]).toContain(
      "sync-vscode-readme"
    );
    expect(vscodePackageJson.scripts.package).toContain("sync-vscode-readme");
  });
});
