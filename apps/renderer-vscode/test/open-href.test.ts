import { mkdirSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { mkdtempTestingUnit } from "@airp/test-kit";
import { afterEach, describe, expect, it } from "vitest";
import {
  classifyHref,
  externalUriParts,
  openHref,
  resolveLocalHref,
} from "../src/open-href";

describe("open-href", () => {
  const temps: string[] = [];

  afterEach(async () => {
    for (const dir of temps) {
      await rm(dir, { force: true, recursive: true });
    }
    temps.length = 0;
  });

  async function tempRoot(prefix: string): Promise<string> {
    const dir = await mkdtempTestingUnit("airp-renderer-vscode", prefix);
    temps.push(dir);
    return dir;
  }

  it("classifies http, https, and mailto as external", () => {
    expect(classifyHref("https://example.com/a?x=1").kind).toBe("external");
    expect(classifyHref("http://example.com").kind).toBe("external");
    expect(classifyHref("mailto:dev@example.com").kind).toBe("external");
  });

  it("rejects javascript, command, vscode, and data schemes", () => {
    expect(classifyHref("javascript:alert(1)").kind).toBe("rejected");
    expect(classifyHref("command:airp.renderer.open").kind).toBe("rejected");
    expect(classifyHref("vscode:extension/airp").kind).toBe("rejected");
    expect(classifyHref("data:text/plain,hello").kind).toBe("rejected");
  });

  it("looks up relative paths from the document dir, then workspace folders", async () => {
    const root = await tempRoot("href-lookup-");
    const docDir = path.join(root, "docs");
    const workspace = path.join(root, "workspace");
    const other = path.join(root, "other");
    mkdirSync(docDir, { recursive: true });
    mkdirSync(workspace, { recursive: true });
    mkdirSync(other, { recursive: true });
    writeFileSync(path.join(docDir, "local.ts"), "doc");
    writeFileSync(path.join(workspace, "repo.ts"), "ws");
    writeFileSync(path.join(other, "other.ts"), "other");

    const ctx = {
      documentDir: docDir,
      owningWorkspaceFolder: workspace,
      workspaceFolders: [workspace, other],
    };

    expect(resolveLocalHref("local.ts", ctx)).toBe(
      path.join(docDir, "local.ts")
    );
    expect(resolveLocalHref("repo.ts", ctx)).toBe(
      path.join(workspace, "repo.ts")
    );
    expect(resolveLocalHref("other.ts", ctx)).toBe(
      path.join(other, "other.ts")
    );
  });

  it("allows parent segments and paths outside the workspace", async () => {
    const root = await tempRoot("href-parent-");
    const docDir = path.join(root, "docs", "airp");
    const outside = path.join(root, "outside.ts");
    mkdirSync(docDir, { recursive: true });
    writeFileSync(outside, "out");

    expect(
      resolveLocalHref("../../outside.ts", {
        documentDir: docDir,
        workspaceFolders: [path.join(root, "docs")],
      })
    ).toBe(outside);
  });

  it("tries a slash-prefixed href as an absolute path, then as a workspace path", async () => {
    const root = await tempRoot("href-slash-");
    const workspace = path.join(root, "workspace");
    mkdirSync(path.join(workspace, "apps"), { recursive: true });
    const repoFile = path.join(workspace, "apps", "paths.ts");
    writeFileSync(repoFile, "repo");

    const ctx = {
      documentDir: path.join(workspace, "docs"),
      owningWorkspaceFolder: workspace,
      workspaceFolders: [workspace],
    };
    mkdirSync(ctx.documentDir, { recursive: true });

    expect(resolveLocalHref("/apps/paths.ts", ctx)).toBe(repoFile);
    expect(resolveLocalHref(repoFile, ctx)).toBe(repoFile);

    writeFileSync(path.join(ctx.documentDir, "only-here.ts"), "doc");
    expect(resolveLocalHref("/only-here.ts", ctx)).toBeUndefined();
    expect(
      resolveLocalHref("/apps/paths.ts", {
        documentDir: ctx.documentDir,
        workspaceFolders: [],
      })
    ).toBeUndefined();
  });

  it("converts file URIs and strips query, fragment, and line suffixes", async () => {
    const root = await tempRoot("href-file-");
    const filePath = path.join(root, "foo.ts");
    writeFileSync(filePath, "src");
    const ctx = {
      documentDir: root,
      workspaceFolders: [root],
    };

    expect(resolveLocalHref(pathToFileURL(filePath).href, ctx)).toBe(filePath);
    expect(resolveLocalHref("foo.ts?raw=1#L12", ctx)).toBe(filePath);
    expect(resolveLocalHref("foo.ts:12", ctx)).toBe(filePath);
    expect(resolveLocalHref("foo.ts:12:3", ctx)).toBe(filePath);
  });

  it("keeps a Windows drive path after stripping a trailing line number", () => {
    const seen: string[] = [];
    resolveLocalHref(
      "C:\\foo.ts:12",
      { documentDir: "/docs", workspaceFolders: [] },
      (candidate) => {
        seen.push(candidate);
        return false;
      }
    );
    expect(seen.some((candidate) => candidate === "C:\\foo.ts")).toBe(true);
    expect(seen.some((candidate) => candidate.includes(":12"))).toBe(false);
  });

  it("opens an existing local target and reports missing or refused opens", async () => {
    const root = await tempRoot("href-open-");
    const filePath = path.join(root, "readme.md");
    writeFileSync(filePath, "ok");
    const opened: unknown[] = [];

    await expect(
      openHref("readme.md", {
        documentDir: root,
        workspaceFolders: [root],
        openExternal: (target) => {
          opened.push(target);
          return Promise.resolve(true);
        },
      })
    ).resolves.toEqual({ ok: true });
    expect(opened).toEqual([{ fsPath: filePath, kind: "local" }]);

    await expect(
      openHref("missing.md", {
        documentDir: root,
        workspaceFolders: [root],
        openExternal: () => Promise.resolve(true),
      })
    ).resolves.toEqual({
      href: "missing.md",
      ok: false,
      reason: "not-found",
    });

    await expect(
      openHref("https://example.com/a?x=1", {
        documentDir: root,
        workspaceFolders: [root],
        openExternal: () => Promise.resolve(false),
      })
    ).resolves.toEqual({
      href: "https://example.com/a?x=1",
      ok: false,
      reason: "open-failed",
    });

    await expect(
      openHref("javascript:alert(1)", {
        documentDir: root,
        workspaceFolders: [root],
        openExternal: () => Promise.resolve(true),
      })
    ).resolves.toEqual({
      href: "javascript:alert(1)",
      ok: false,
      reason: "rejected-scheme",
    });
  });

  it("opens directories with the same lookup rules", async () => {
    const root = await tempRoot("href-dir-");
    const dirPath = path.join(root, "skills");
    mkdirSync(dirPath);
    const opened: unknown[] = [];

    await expect(
      openHref("skills", {
        documentDir: root,
        workspaceFolders: [root],
        openExternal: (target) => {
          opened.push(target);
          return Promise.resolve(true);
        },
      })
    ).resolves.toEqual({ ok: true });
    expect(opened).toEqual([{ fsPath: dirPath, kind: "local" }]);
  });

  it("passes the original external href through without rewriting query", async () => {
    const opened: unknown[] = [];
    const href = "https://example.com/a?x=1&y=two%20words";
    await openHref(href, {
      documentDir: "/docs",
      workspaceFolders: [],
      openExternal: (target) => {
        opened.push(target);
        return Promise.resolve(true);
      },
    });
    expect(opened).toEqual([{ href, kind: "external" }]);
  });

  it("splits external hrefs without rewriting the original query", () => {
    expect(externalUriParts("https://example.com/a?x=1&y=two%20words")).toEqual(
      {
        authority: "example.com",
        fragment: "",
        path: "/a",
        query: "x=1&y=two%20words",
        scheme: "https",
      }
    );
    expect(externalUriParts("mailto:dev@example.com")).toEqual({
      authority: "",
      fragment: "",
      path: "dev@example.com",
      query: "",
      scheme: "mailto",
    });
  });
});
