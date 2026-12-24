import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const l10nDir = path.join(packageDir, "l10n");

describe("l10n bundles", () => {
  it("keeps every locale bundle aligned with the English keys", () => {
    const fallback = JSON.parse(
      readFileSync(path.join(l10nDir, "bundle.l10n.json"), "utf8")
    ) as Record<string, string>;
    const fallbackKeys = Object.keys(fallback).sort();
    expect(fallbackKeys.length).toBeGreaterThan(0);

    const localeFiles = readdirSync(l10nDir).filter(
      (name) => name.startsWith("bundle.l10n.") && name !== "bundle.l10n.json"
    );
    expect(localeFiles.length).toBeGreaterThan(0);

    for (const fileName of localeFiles) {
      const localized = JSON.parse(
        readFileSync(path.join(l10nDir, fileName), "utf8")
      ) as Record<string, string>;
      expect(Object.keys(localized).sort(), fileName).toEqual(fallbackKeys);
    }
  });

  it("keeps open-href failure placeholders in every locale bundle", () => {
    const keys = [
      "This link uses a blocked URI scheme: {0}",
      "Could not find the file or folder: {0}",
      "Could not open the link: {0}",
    ];
    const files = readdirSync(l10nDir).filter((name) =>
      name.startsWith("bundle.l10n")
    );
    for (const fileName of files) {
      const bundle = JSON.parse(
        readFileSync(path.join(l10nDir, fileName), "utf8")
      ) as Record<string, string>;
      for (const key of keys) {
        expect(bundle[key], `${fileName} ${key}`).toContain("{0}");
        expect(
          bundle[key]?.replace("{0}", "https://example.com"),
          `${fileName} ${key}`
        ).toContain("https://example.com");
      }
    }
  });
});
