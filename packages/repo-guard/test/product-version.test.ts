import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  bumpProductVersion,
  collectProductVersionCheckErrors,
  readRootProductVersion,
} from "../product-version.mjs";
import { ROOT } from "../repo-root.mjs";

const PRODUCT_VERSION_SCRIPT = path.join(
  ROOT,
  "packages/repo-guard/product-version.mjs"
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
  skillVersion?: string;
  planSkillVersion?: string;
  buildSkillVersion?: string;
  rememberSkillVersion?: string;
  schemaVersion?: string;
  packageVersion?: string;
}): string {
  const root = mkdtempSync(path.join(tmpdir(), "airp-product-version-"));
  const packageVersion = options?.packageVersion ?? "1.1.5";
  const skillVersion = options?.skillVersion ?? packageVersion;
  const planSkillVersion = options?.planSkillVersion ?? packageVersion;
  const buildSkillVersion = options?.buildSkillVersion ?? packageVersion;
  const rememberSkillVersion = options?.rememberSkillVersion ?? packageVersion;
  const schemaVersion = options?.schemaVersion ?? "1.1.0";

  writeRel(
    root,
    "package.json",
    `${JSON.stringify({ name: "airp", version: packageVersion }, null, 2)}\n`
  );
  writeRel(
    root,
    "packages/utils/package.json",
    `${JSON.stringify({ name: "@airp/utils", version: packageVersion }, null, 2)}\n`
  );
  writeRel(
    root,
    "apps/validate-cli/package.json",
    `${JSON.stringify({ name: "@airp/validate-cli", version: packageVersion }, null, 2)}\n`
  );
  writeRel(
    root,
    "packages/renderer-target-html/src/shared/product-chrome.ts",
    `export const AIRP_RENDERER_PRODUCT_VERSION = "${packageVersion}";\n`
  );
  writeRel(
    root,
    ".agents/skills/project/airp/SKILL.md",
    `---\ndescription: >-\n  skill ${skillVersion} · schema ${schemaVersion} — demo\n---\n`
  );
  writeRel(
    root,
    ".agents/skills/project/airp-plan/SKILL.md",
    `---\ndescription: skill ${planSkillVersion} · schema ${schemaVersion} — demo\n---\n`
  );
  writeRel(
    root,
    ".agents/skills/project/airp-build/SKILL.md",
    `---\ndescription: skill ${buildSkillVersion} · schema ${schemaVersion} — demo\n---\n`
  );
  writeRel(
    root,
    ".agents/skills/project/airp-remember/SKILL.md",
    `---\ndescription: skill ${rememberSkillVersion} · schema ${schemaVersion} — demo\n---\n`
  );
  writeRel(
    root,
    "packages/protocol/src/schemas/1.1.0/document.schema.json",
    `${JSON.stringify(
      {
        properties: {
          schemaVersion: { const: "1.1.0" },
        },
      },
      null,
      2
    )}\n`
  );
  return root;
}

describe("product version lockstep", () => {
  it("passes --check against the current workspace", () => {
    expect(collectProductVersionCheckErrors()).toEqual([]);
    expect(readRootProductVersion()).toBe(
      JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).version
    );
    const result = spawnSync(
      process.execPath,
      [PRODUCT_VERSION_SCRIPT, "--check"],
      { encoding: "utf8" }
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("[product-version] OK");
  });

  it("reports a drifted /airp skill version", () => {
    const root = createFixtureRoot({ skillVersion: "1.2.0" });
    expect(collectProductVersionCheckErrors(root)).toEqual([
      ".agents/skills/project/airp/SKILL.md: skill 1.2.0 != 1.1.5",
    ]);
  });

  it("reports a drifted /airp-plan skill version", () => {
    const root = createFixtureRoot({ planSkillVersion: "1.2.0" });
    expect(collectProductVersionCheckErrors(root)).toEqual([
      ".agents/skills/project/airp-plan/SKILL.md: skill 1.2.0 != 1.1.5",
    ]);
  });

  it("reports a drifted /airp-build skill version", () => {
    const root = createFixtureRoot({ buildSkillVersion: "1.2.0" });
    expect(collectProductVersionCheckErrors(root)).toEqual([
      ".agents/skills/project/airp-build/SKILL.md: skill 1.2.0 != 1.1.5",
    ]);
  });

  it("reports a drifted /airp-remember skill version", () => {
    const root = createFixtureRoot({ rememberSkillVersion: "1.2.0" });
    expect(collectProductVersionCheckErrors(root)).toEqual([
      ".agents/skills/project/airp-remember/SKILL.md: skill 1.2.0 != 1.1.5",
    ]);
  });

  it("bumps package, chrome, and skill versions together", () => {
    const root = createFixtureRoot({
      planSkillVersion: "1.2.0",
      skillVersion: "1.2.0",
      buildSkillVersion: "1.2.0",
      rememberSkillVersion: "1.2.0",
    });
    bumpProductVersion("1.1.6", root);

    expect(readRootProductVersion(root)).toBe("1.1.6");
    expect(collectProductVersionCheckErrors(root)).toEqual([]);
    expect(
      readFileSync(
        path.join(root, ".agents/skills/project/airp/SKILL.md"),
        "utf8"
      )
    ).toContain("skill 1.1.6 · schema 1.1.0");
    expect(
      readFileSync(
        path.join(root, ".agents/skills/project/airp-plan/SKILL.md"),
        "utf8"
      )
    ).toContain("skill 1.1.6 · schema 1.1.0");
    expect(
      readFileSync(
        path.join(root, ".agents/skills/project/airp-build/SKILL.md"),
        "utf8"
      )
    ).toContain("skill 1.1.6 · schema 1.1.0");
    expect(
      readFileSync(
        path.join(root, ".agents/skills/project/airp-remember/SKILL.md"),
        "utf8"
      )
    ).toContain("skill 1.1.6 · schema 1.1.0");
    expect(
      readFileSync(
        path.join(
          root,
          "packages/renderer-target-html/src/shared/product-chrome.ts"
        ),
        "utf8"
      )
    ).toContain('AIRP_RENDERER_PRODUCT_VERSION = "1.1.6"');
    expect(
      JSON.parse(
        readFileSync(path.join(root, "packages/utils/package.json"), "utf8")
      ).version
    ).toBe("1.1.6");
  });
});
