import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROOT } from "../repo-root.mjs";

const SKILL_ROOT = path.join(ROOT, ".agents/skills/project/airp");
const PREPARE_SCRIPT = path.join(SKILL_ROOT, "scripts/prepare-airp.mjs");
const WRITE_SCRIPT = path.join(SKILL_ROOT, "scripts/write-airpwork.mjs");
const FINISH_SCRIPT = path.join(SKILL_ROOT, "scripts/finish-airp.mjs");
const WORK_DIR = path.join(ROOT, ".tmp/airp");
const ID_RE = /^[a-z0-9]{10}$/;
const WORK_NAME_RE = /^\d{14}\.airpwork\.json$/;
const WORK_REL_RE = /^\.tmp\/airp\/\d{14}\.airpwork\.json$/;
const WORK_SUFFIX_RE = /\.airpwork\.json$/;
/** finish-airp shells out to `npx @airp/validate-cli`, which often exceeds 5s. */
const FINISH_AIRP_TIMEOUT_MS = 30_000;

const createdOfficial: string[] = [];
const createdTempDirs: string[] = [];
const createdWork: string[] = [];

function runSkillScript(
  script: string,
  args: string[],
  input?: string,
  cwd = ROOT
) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: "utf8",
    input,
  });
}

function workCopyJson() {
  return `${JSON.stringify({
    meta: { title: "Work copy roundtrip", kind: "generic" },
    i18n: { locale: "zh-CN" },
    blocks: [{ type: "paragraph", text: "Hello from a work copy." }],
  })}\n`;
}

afterEach(() => {
  for (const file of createdOfficial) {
    rmSync(file, { force: true });
  }
  createdOfficial.length = 0;
  for (const file of createdWork) {
    rmSync(file, { force: true });
    const stamp = path.basename(file).replace(WORK_SUFFIX_RE, "");
    rmSync(path.join(path.dirname(file), `${stamp}.airpstamped.json`), {
      force: true,
    });
  }
  createdWork.length = 0;
  for (const dir of createdTempDirs) {
    rmSync(dir, { force: true, recursive: true });
  }
  createdTempDirs.length = 0;
});

describe("prepare-airp", () => {
  it("prints help on stderr and exits 0 without creating a work dir", () => {
    const workDir = path.join(
      os.tmpdir(),
      `airp-prepare-help-${Date.now()}-${process.pid}`
    );
    const result = runSkillScript(PREPARE_SCRIPT, [
      "--work-dir",
      workDir,
      "--help",
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain(
      "Usage: node scripts/prepare-airp.mjs [--work-dir <dir>] [path/to/file.airp.json]"
    );
    expect(existsSync(workDir)).toBe(false);
  });

  it("prints a work-copy path and creates .tmp/airp on create", () => {
    const result = runSkillScript(PREPARE_SCRIPT, []);
    expect(result.status).toBe(0);
    const workRel = result.stdout.trim();
    expect(workRel).toMatch(WORK_REL_RE);
    expect(existsSync(WORK_DIR)).toBe(true);
    expect(existsSync(path.join(ROOT, workRel))).toBe(false);
  });

  it("creates the default work dir under the current project location", () => {
    const projectDir = mkdtempSync(path.join(os.tmpdir(), "airp-project-"));
    createdTempDirs.push(projectDir);
    const result = runSkillScript(PREPARE_SCRIPT, [], undefined, projectDir);
    expect(result.status).toBe(0);
    const workRel = result.stdout.trim();
    expect(workRel).toMatch(WORK_REL_RE);
    expect(existsSync(path.join(projectDir, ".tmp/airp"))).toBe(true);
    expect(existsSync(path.join(projectDir, workRel))).toBe(false);
  });

  it("creates the given --work-dir and prints a work-copy path under it", () => {
    const workDir = mkdtempSync(path.join(os.tmpdir(), "airp-work-"));
    createdTempDirs.push(workDir);
    const result = runSkillScript(PREPARE_SCRIPT, ["--work-dir", workDir]);
    expect(result.status).toBe(0);
    const workPath = result.stdout.trim();
    expect(path.dirname(workPath)).toBe(workDir);
    expect(path.basename(workPath)).toMatch(WORK_NAME_RE);
    expect(existsSync(workDir)).toBe(true);
    expect(existsSync(workPath)).toBe(false);
  });

  it("strips schemaVersion, handles, and stamp fields when updating", () => {
    const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-prepare-"));
    const officialPath = path.join(officialDir, "existing.airp.json");
    createdOfficial.push(officialPath);
    writeFileSync(
      officialPath,
      `${JSON.stringify(
        {
          schemaVersion: "1.1.0",
          meta: {
            title: "Existing",
            kind: "generic",
            createdAt: "2026-01-01T00:00:00.000Z",
            createdBy: "Author <a@example.com>",
            updatedAt: "2026-01-02T00:00:00.000Z",
            updatedBy: "Editor",
          },
          i18n: { locale: "zh-CN" },
          blocks: [
            {
              "@id": "aaaaaaaaaa",
              type: "paragraph",
              text: "Keep this sentence.",
            },
          ],
        },
        null,
        2
      )}\n`
    );

    const result = runSkillScript(PREPARE_SCRIPT, [officialPath]);
    expect(result.status).toBe(0);
    const workRel = result.stdout.trim();
    const workAbs = path.join(ROOT, workRel);
    createdWork.push(workAbs);
    const work = JSON.parse(readFileSync(workAbs, "utf8")) as {
      schemaVersion?: unknown;
      meta: Record<string, unknown>;
      blocks: Record<string, unknown>[];
    };
    expect(work.schemaVersion).toBeUndefined();
    expect(work.meta.createdAt).toBeUndefined();
    expect(work.meta.createdBy).toBeUndefined();
    expect(work.meta.updatedAt).toBeUndefined();
    expect(work.meta.updatedBy).toBeUndefined();
    expect(work.blocks[0]?.["@id"]).toBeUndefined();
    expect(work.blocks[0]?.text).toBe("Keep this sentence.");
  });

  it("rejects an official document whose schemaVersion this skill does not write", () => {
    const officialDir = mkdtempSync(
      path.join(os.tmpdir(), "airp-prepare-old-")
    );
    createdTempDirs.push(officialDir);
    const officialPath = path.join(officialDir, "legacy.airp.json");
    writeFileSync(
      officialPath,
      `${JSON.stringify(
        {
          schemaVersion: "1.0.0",
          meta: {
            title: { "zh-CN": "旧文档" },
            kind: "generic",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
          i18n: { defaultLocale: "zh-CN", locales: ["zh-CN"] },
          blocks: [{ type: "paragraph", text: "Stay." }],
        },
        null,
        2
      )}\n`
    );

    const workDir = mkdtempSync(path.join(os.tmpdir(), "airp-work-old-"));
    createdTempDirs.push(workDir);
    const result = runSkillScript(PREPARE_SCRIPT, [
      "--work-dir",
      workDir,
      officialPath,
    ]);
    expect(result.status).not.toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("schemaVersion 1.0.0");
    expect(result.stderr).toContain("does not migrate");
    expect(
      existsSync(workDir) &&
        readdirSync(workDir).some((name) => name.endsWith(".airpwork.json"))
    ).toBe(false);
  });

  it("rejects an official document that is missing schemaVersion", () => {
    const officialDir = mkdtempSync(
      path.join(os.tmpdir(), "airp-prepare-missing-")
    );
    createdTempDirs.push(officialDir);
    const officialPath = path.join(officialDir, "missing-version.airp.json");
    writeFileSync(
      officialPath,
      `${JSON.stringify(
        {
          meta: { title: "No version", kind: "generic" },
          i18n: { locale: "zh-CN" },
          blocks: [{ type: "paragraph", text: "Stay." }],
        },
        null,
        2
      )}\n`
    );

    const workDir = mkdtempSync(path.join(os.tmpdir(), "airp-work-missing-"));
    createdTempDirs.push(workDir);
    const result = runSkillScript(PREPARE_SCRIPT, [
      "--work-dir",
      workDir,
      officialPath,
    ]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("missing schemaVersion");
    expect(
      readdirSync(workDir).some((name) => name.endsWith(".airpwork.json"))
    ).toBe(false);
  });
});

describe("write-airpwork", () => {
  it("prints help on stderr and exits 0", () => {
    const result = runSkillScript(WRITE_SCRIPT, ["--help"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain(
      "Usage: node scripts/write-airpwork.mjs <airpwork.json>"
    );
  });

  it("writes compact JSON from stdin to the work-copy path", () => {
    mkdirSync(WORK_DIR, { recursive: true });
    const workAbs = path.join(WORK_DIR, "20990101000005.airpwork.json");
    createdWork.push(workAbs);
    const pretty = `${JSON.stringify(
      {
        meta: { title: "Written from stdin", kind: "generic" },
        i18n: { locale: "zh-CN" },
        blocks: [{ type: "paragraph", text: "Keep this sentence." }],
      },
      null,
      2
    )}\n`;

    const result = runSkillScript(WRITE_SCRIPT, [workAbs], pretty);
    expect(result.status).toBe(0);
    const written = readFileSync(workAbs, "utf8");
    expect(written.endsWith("\n")).toBe(true);
    expect(written.trimEnd().includes("\n")).toBe(false);
    const work = JSON.parse(written) as {
      meta: { title: string };
      blocks: { text: string }[];
    };
    expect(work.meta.title).toBe("Written from stdin");
    expect(work.blocks[0]?.text).toBe("Keep this sentence.");
  });

  it("rejects an official *.airp.json path and leaves no file behind", () => {
    const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-write-"));
    createdTempDirs.push(officialDir);
    const officialPath = path.join(officialDir, "created.airp.json");
    createdOfficial.push(officialPath);

    const result = runSkillScript(WRITE_SCRIPT, [officialPath], workCopyJson());
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("YYYYMMDDHHmmss.airpwork.json");
    expect(existsSync(officialPath)).toBe(false);
  });

  it("rejects invalid JSON and does not write the work copy", () => {
    mkdirSync(WORK_DIR, { recursive: true });
    const workAbs = path.join(WORK_DIR, "20990101000006.airpwork.json");
    createdWork.push(workAbs);

    const result = runSkillScript(WRITE_SCRIPT, [workAbs], "{not json");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("JSON parse failed");
    expect(existsSync(workAbs)).toBe(false);
  });
});

describe("finish-airp", () => {
  it("prints help on stderr and exits 0", () => {
    const result = runSkillScript(FINISH_SCRIPT, ["--help"]);
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain(
      "Usage: node scripts/finish-airp.mjs <airpwork.json> <path/to/file.airp.json>"
    );
  });

  it(
    "writes the official file under the current project location",
    () => {
      const projectDir = mkdtempSync(
        path.join(os.tmpdir(), "airp-finish-project-")
      );
      createdTempDirs.push(projectDir);
      const workDir = path.join(projectDir, ".tmp/airp");
      mkdirSync(workDir, { recursive: true });
      const workRel = ".tmp/airp/20990101000009.airpwork.json";
      const workAbs = path.join(projectDir, workRel);
      createdWork.push(workAbs);
      writeFileSync(workAbs, workCopyJson());

      const officialRel = ".docs/airp/created.airp.json";
      const officialPath = path.join(projectDir, officialRel);
      createdOfficial.push(officialPath, path.join(ROOT, officialRel));

      const result = runSkillScript(
        FINISH_SCRIPT,
        [workRel, officialRel],
        undefined,
        projectDir
      );
      expect(result.status).toBe(0);
      expect(result.stdout).toContain("OK  validate");
      expect(existsSync(officialPath)).toBe(true);
      expect(existsSync(path.join(ROOT, officialRel))).toBe(false);
    },
    FINISH_AIRP_TIMEOUT_MS
  );

  it(
    "roundtrips a create and writes a stamped official file",
    () => {
      mkdirSync(WORK_DIR, { recursive: true });
      const workAbs = path.join(WORK_DIR, "20990101000001.airpwork.json");
      createdWork.push(workAbs);
      writeFileSync(workAbs, workCopyJson());

      const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-finish-"));
      const officialPath = path.join(officialDir, "created.airp.json");
      createdOfficial.push(officialPath);

      const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain("OK  validate");
      expect(existsSync(workAbs)).toBe(false);
      expect(
        existsSync(path.join(WORK_DIR, "20990101000001.airpstamped.json"))
      ).toBe(false);

      const officialText = readFileSync(officialPath, "utf8");
      expect(officialText.endsWith("\n")).toBe(true);
      const official = JSON.parse(officialText) as {
        schemaVersion: string;
        meta: Record<string, string>;
        blocks: Record<string, string>[];
      };
      expect(official.schemaVersion).toBe("1.1.0");
      expect(official.blocks[0]?.["@id"]).toMatch(ID_RE);
      expect(Object.keys(official.blocks[0] ?? {})[0]).toBe("@id");
      expect(official.meta.createdAt).toBeTruthy();
      expect(official.meta.createdBy).toBeTruthy();
      expect(official.meta.updatedAt).toBeTruthy();
      expect(official.meta.updatedBy).toBeTruthy();
      expect(official.meta.title).toBe("Work copy roundtrip");
    },
    FINISH_AIRP_TIMEOUT_MS
  );

  it(
    "stamps and cleans up next to a work copy outside the default work dir",
    () => {
      const workDir = mkdtempSync(path.join(os.tmpdir(), "airp-work-finish-"));
      createdTempDirs.push(workDir);
      const workAbs = path.join(workDir, "20990101000004.airpwork.json");
      createdWork.push(workAbs);
      writeFileSync(workAbs, workCopyJson());

      const officialDir = mkdtempSync(
        path.join(os.tmpdir(), "airp-finish-custom-")
      );
      createdTempDirs.push(officialDir);
      const officialPath = path.join(officialDir, "created.airp.json");
      createdOfficial.push(officialPath);

      const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
      expect(result.status).toBe(0);
      expect(result.stdout).toContain("OK  validate");
      expect(existsSync(workAbs)).toBe(false);
      expect(
        existsSync(path.join(workDir, "20990101000004.airpstamped.json"))
      ).toBe(false);
      expect(existsSync(officialPath)).toBe(true);
    },
    FINISH_AIRP_TIMEOUT_MS
  );

  it(
    "keeps original createdAt and createdBy on update",
    () => {
      mkdirSync(WORK_DIR, { recursive: true });
      const workAbs = path.join(WORK_DIR, "20990101000002.airpwork.json");
      createdWork.push(workAbs);
      writeFileSync(workAbs, workCopyJson());

      const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-update-"));
      const officialPath = path.join(officialDir, "existing.airp.json");
      createdOfficial.push(officialPath);
      writeFileSync(
        officialPath,
        `${JSON.stringify(
          {
            schemaVersion: "1.1.0",
            meta: {
              title: "Old title",
              kind: "generic",
              createdAt: "2026-01-01T00:00:00.000Z",
              createdBy: "Original Author <orig@example.com>",
              updatedAt: "2026-01-02T00:00:00.000Z",
              updatedBy: "Old Editor",
            },
            i18n: { locale: "zh-CN" },
            blocks: [
              {
                "@id": "bbbbbbbbbb",
                type: "paragraph",
                text: "Old text.",
              },
            ],
          },
          null,
          2
        )}\n`
      );

      const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
      expect(result.status).toBe(0);
      const official = JSON.parse(readFileSync(officialPath, "utf8")) as {
        meta: Record<string, string>;
        blocks: Record<string, string>[];
      };
      expect(official.meta.createdAt).toBe("2026-01-01T00:00:00.000Z");
      expect(official.meta.createdBy).toBe(
        "Original Author <orig@example.com>"
      );
      expect(official.meta.updatedAt).not.toBe("2026-01-02T00:00:00.000Z");
      expect(official.meta.title).toBe("Work copy roundtrip");
      expect(official.blocks[0]?.["@id"]).not.toBe("bbbbbbbbbb");
    },
    FINISH_AIRP_TIMEOUT_MS
  );

  it(
    "does not overwrite the official file when validation fails",
    () => {
      mkdirSync(WORK_DIR, { recursive: true });
      const workAbs = path.join(WORK_DIR, "20990101000003.airpwork.json");
      createdWork.push(workAbs);
      writeFileSync(
        workAbs,
        `${JSON.stringify({
          meta: { title: "Broken", kind: "generic" },
          i18n: { locale: "zh-CN" },
          blocks: [{ type: "paragraph" }],
        })}\n`
      );

      const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-fail-"));
      const officialPath = path.join(officialDir, "keep.airp.json");
      createdOfficial.push(officialPath);
      const original = `${JSON.stringify(
        {
          schemaVersion: "1.1.0",
          meta: {
            title: "Keep me",
            kind: "generic",
            createdAt: "2026-01-01T00:00:00.000Z",
            createdBy: "Keeper",
          },
          i18n: { locale: "zh-CN" },
          blocks: [
            {
              "@id": "cccccccccc",
              type: "paragraph",
              text: "Stay.",
            },
          ],
        },
        null,
        2
      )}\n`;
      writeFileSync(officialPath, original);

      const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
      expect(result.status).not.toBe(0);
      expect(readFileSync(officialPath, "utf8")).toBe(original);
      expect(existsSync(workAbs)).toBe(true);
    },
    FINISH_AIRP_TIMEOUT_MS
  );

  it("does not overwrite an official file whose schemaVersion this skill does not write", () => {
    mkdirSync(WORK_DIR, { recursive: true });
    const workAbs = path.join(WORK_DIR, "20990101000007.airpwork.json");
    createdWork.push(workAbs);
    writeFileSync(workAbs, workCopyJson());

    const officialDir = mkdtempSync(path.join(os.tmpdir(), "airp-finish-old-"));
    createdTempDirs.push(officialDir);
    const officialPath = path.join(officialDir, "legacy.airp.json");
    const original = `${JSON.stringify(
      {
        schemaVersion: "1.0.0",
        meta: {
          title: { "zh-CN": "旧文档" },
          kind: "generic",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        i18n: { defaultLocale: "zh-CN", locales: ["zh-CN"] },
        blocks: [{ type: "paragraph", text: "Stay." }],
      },
      null,
      2
    )}\n`;
    writeFileSync(officialPath, original);

    const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("schemaVersion 1.0.0");
    expect(result.stderr).toContain("does not migrate");
    expect(readFileSync(officialPath, "utf8")).toBe(original);
    expect(existsSync(workAbs)).toBe(true);
  });

  it(
    "stamps the skill schemaVersion even when the work copy names another version",
    () => {
      mkdirSync(WORK_DIR, { recursive: true });
      const workAbs = path.join(WORK_DIR, "20990101000008.airpwork.json");
      createdWork.push(workAbs);
      writeFileSync(
        workAbs,
        `${JSON.stringify({
          schemaVersion: "1.0.0",
          meta: { title: "Work copy roundtrip", kind: "generic" },
          i18n: { locale: "zh-CN" },
          blocks: [{ type: "paragraph", text: "Hello from a work copy." }],
        })}\n`
      );

      const officialDir = mkdtempSync(
        path.join(os.tmpdir(), "airp-finish-stamp-version-")
      );
      createdTempDirs.push(officialDir);
      const officialPath = path.join(officialDir, "created.airp.json");
      createdOfficial.push(officialPath);

      const result = runSkillScript(FINISH_SCRIPT, [workAbs, officialPath]);
      expect(result.status).toBe(0);
      const official = JSON.parse(readFileSync(officialPath, "utf8")) as {
        schemaVersion: string;
      };
      expect(official.schemaVersion).toBe("1.1.0");
    },
    FINISH_AIRP_TIMEOUT_MS
  );
});
