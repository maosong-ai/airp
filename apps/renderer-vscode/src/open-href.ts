import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCHEME_RE = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;
const WINDOWS_ABS_RE = /^[a-zA-Z]:[\\/]/;
const TRAILING_LINE_RE = /:\d+$/;
const LEADING_SLASHES_RE = /^\/+/;
const PATH_SEPARATOR_RE = /([/\\])/;
const EXTERNAL_HTTP_RE =
  /^(https?):\/\/([^/?#]*)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/i;
const MAILTO_RE = /^mailto:([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/i;
const EXTERNAL_SCHEMES = new Set(["http", "https", "mailto"]);

export type ClassifiedHref =
  | { href: string; kind: "external" }
  | { href: string; kind: "local" }
  | { href: string; kind: "rejected"; scheme: string }
  | { href: string; kind: "ignored" };

export interface LocalLookupContext {
  documentDir: string;
  owningWorkspaceFolder?: string;
  workspaceFolders: readonly string[];
}

export type OpenExternalTarget =
  | { href: string; kind: "external" }
  | { fsPath: string; kind: "local" };

export interface OpenHrefDeps extends LocalLookupContext {
  exists?: (fsPath: string) => boolean;
  openExternal: (target: OpenExternalTarget) => Promise<boolean>;
}

export interface ExternalUriParts {
  authority: string;
  fragment: string;
  path: string;
  query: string;
  scheme: string;
}

export type OpenHrefResult =
  | { ok: true }
  | {
      href: string;
      ok: false;
      reason: "not-found" | "open-failed" | "rejected-scheme";
    };

/**
 * Split an external href into URI parts without encoding or decoding.
 * Returns undefined when the string is not an allowlisted external href.
 */
export function externalUriParts(href: string): ExternalUriParts | undefined {
  const mailto = MAILTO_RE.exec(href);
  if (mailto) {
    return {
      authority: "",
      fragment: mailto[3] ?? "",
      path: mailto[1] ?? "",
      query: mailto[2] ?? "",
      scheme: "mailto",
    };
  }
  const http = EXTERNAL_HTTP_RE.exec(href);
  if (!http?.[1]) {
    return;
  }
  return {
    authority: http[2] ?? "",
    fragment: http[5] ?? "",
    path: http[3] || "/",
    query: http[4] ?? "",
    scheme: http[1].toLowerCase(),
  };
}

/** Classify a document href without rewriting it. */
export function classifyHref(raw: string): ClassifiedHref {
  const href = raw.trim();
  if (href === "" || href.startsWith("#")) {
    return { href: raw, kind: "ignored" };
  }
  const scheme = readScheme(href);
  if (!scheme) {
    return { href, kind: "local" };
  }
  if (scheme === "file" || EXTERNAL_SCHEMES.has(scheme)) {
    return {
      href,
      kind: scheme === "file" ? "local" : "external",
    };
  }
  return { href, kind: "rejected", scheme };
}

/**
 * Resolve a local href to an existing filesystem path.
 * Lookup order: document dir → owning workspace → remaining workspace folders.
 */
export function resolveLocalHref(
  href: string,
  ctx: LocalLookupContext,
  exists: (fsPath: string) => boolean = pathExists
): string | undefined {
  const prepared = prepareLocalPath(href);
  if (!prepared) {
    return;
  }
  if (WINDOWS_ABS_RE.test(prepared)) {
    return exists(prepared) ? prepared : undefined;
  }
  if (prepared.startsWith("/") || path.isAbsolute(prepared)) {
    return resolveAbsoluteLocal(prepared, ctx, exists);
  }
  return lookupRelative(prepared, ctx, exists);
}

/** Open an external or local href through injected host APIs. */
export async function openHref(
  rawHref: string,
  deps: OpenHrefDeps
): Promise<OpenHrefResult> {
  const classified = classifyHref(rawHref);
  if (classified.kind === "ignored") {
    return { href: rawHref, ok: false, reason: "rejected-scheme" };
  }
  if (classified.kind === "rejected") {
    return { href: rawHref, ok: false, reason: "rejected-scheme" };
  }
  if (classified.kind === "external") {
    const isOpened = await deps.openExternal({
      href: rawHref,
      kind: "external",
    });
    if (!isOpened) {
      return { href: rawHref, ok: false, reason: "open-failed" };
    }
    return { ok: true };
  }

  const exists = deps.exists ?? pathExists;
  const fsPath = resolveLocalHref(
    classified.href,
    {
      documentDir: deps.documentDir,
      owningWorkspaceFolder: deps.owningWorkspaceFolder,
      workspaceFolders: deps.workspaceFolders,
    },
    exists
  );
  if (!fsPath) {
    return { href: rawHref, ok: false, reason: "not-found" };
  }
  const isOpened = await deps.openExternal({ fsPath, kind: "local" });
  if (!isOpened) {
    return { href: rawHref, ok: false, reason: "open-failed" };
  }
  return { ok: true };
}

export function pathExists(fsPath: string): boolean {
  try {
    statSync(fsPath);
    return true;
  } catch {
    return false;
  }
}

function readScheme(href: string): string | undefined {
  if (WINDOWS_ABS_RE.test(href)) {
    return;
  }
  const match = SCHEME_RE.exec(href);
  return match?.[1]?.toLowerCase();
}

function prepareLocalPath(href: string): string | undefined {
  const scheme = readScheme(href);
  if (scheme === "file") {
    return fileHrefToFsPath(href);
  }
  const withoutQuery = stripQueryAndFragment(href);
  const withoutLines = stripLineSuffix(withoutQuery);
  const decoded = decodePathSegments(withoutLines);
  return decoded === "" ? undefined : decoded;
}

function fileHrefToFsPath(href: string): string | undefined {
  try {
    const url = new URL(href);
    url.hash = "";
    url.search = "";
    return fileURLToPath(url);
  } catch {
    return;
  }
}

function stripQueryAndFragment(href: string): string {
  const query = href.indexOf("?");
  const hash = href.indexOf("#");
  let end = href.length;
  if (query >= 0) {
    end = Math.min(end, query);
  }
  if (hash >= 0) {
    end = Math.min(end, hash);
  }
  return href.slice(0, end);
}

function stripLineSuffix(value: string): string {
  let next = value;
  while (TRAILING_LINE_RE.test(next)) {
    next = next.replace(TRAILING_LINE_RE, "");
  }
  return next;
}

function decodePathSegments(value: string): string {
  return value
    .split(PATH_SEPARATOR_RE)
    .map((part) => {
      if (part === "/" || part === "\\") {
        return part;
      }
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join("");
}

function resolveAbsoluteLocal(
  prepared: string,
  ctx: LocalLookupContext,
  exists: (fsPath: string) => boolean
): string | undefined {
  const absolute = WINDOWS_ABS_RE.test(prepared)
    ? prepared
    : path.resolve(prepared);
  if (exists(absolute) || exists(prepared)) {
    return exists(absolute) ? absolute : prepared;
  }
  if (prepared.startsWith("/") && workspaceLookupRoots(ctx).length > 0) {
    return lookupAgainstRoots(
      prepared.replace(LEADING_SLASHES_RE, ""),
      workspaceLookupRoots(ctx),
      exists
    );
  }
  return;
}

function lookupRelative(
  relative: string,
  ctx: LocalLookupContext,
  exists: (fsPath: string) => boolean
): string | undefined {
  return lookupAgainstRoots(relative, lookupRoots(ctx), exists);
}

function lookupAgainstRoots(
  relative: string,
  roots: readonly string[],
  exists: (fsPath: string) => boolean
): string | undefined {
  for (const root of roots) {
    const candidate = path.resolve(root, relative);
    if (exists(candidate)) {
      return candidate;
    }
  }
  return;
}

function lookupRoots(ctx: LocalLookupContext): string[] {
  return uniqueResolvedRoots([
    ctx.documentDir,
    ctx.owningWorkspaceFolder,
    ...ctx.workspaceFolders,
  ]);
}

function workspaceLookupRoots(ctx: LocalLookupContext): string[] {
  return uniqueResolvedRoots([
    ctx.owningWorkspaceFolder,
    ...ctx.workspaceFolders,
  ]);
}

function uniqueResolvedRoots(
  values: readonly (string | undefined)[]
): string[] {
  const roots: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (!value) {
      continue;
    }
    const resolved = path.resolve(value);
    if (seen.has(resolved)) {
      continue;
    }
    seen.add(resolved);
    roots.push(resolved);
  }
  return roots;
}
