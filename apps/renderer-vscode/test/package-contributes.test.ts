import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const NLS_PLACEHOLDER = /^%(.+)%$/;

const pkg = JSON.parse(
  readFileSync(
    path.join(path.dirname(fileURLToPath(import.meta.url)), "../package.json"),
    "utf8"
  )
) as {
  activationEvents: string[];
  description: string;
  displayName: string;
  contributes: {
    commands: { command: string; title: string }[];
    configuration: {
      properties: Record<
        string,
        {
          default: number;
          description?: string;
          minimum: number;
          scope: string;
          type: string;
        }
      >;
      title: string;
    };
    customEditors: {
      displayName: string;
      priority: string;
      selector: { filenamePattern: string }[];
      viewType: string;
    }[];
    menus: Record<string, { command: string; when: string }[]>;
  };
  main: string;
  name: string;
  publisher: string;
  scripts: Record<string, string>;
};

describe("package contributes", () => {
  it("uses an unscoped marketplace package name", () => {
    expect(pkg.name).toBe("airp-renderer-vscode");
    expect(pkg.publisher).toBe("airp");
    expect(pkg.scripts.package).toContain("vsce package");
    expect(pkg.scripts.package).toContain("--no-dependencies");
    expect(pkg.scripts.package).toContain("sync-vscode-readme");
    expect(pkg.scripts["vscode:prepublish"]).toContain("sync-vscode-readme");
  });

  it("activates on workspace *.airp.json and registers Renderer commands", () => {
    expect(pkg.activationEvents).toContain("workspaceContains:**/*.airp.json");
    expect(pkg.main).toBe("./dist/extension.cjs");
    expect(pkg.contributes.commands.map((c) => c.command)).toEqual(
      expect.arrayContaining(["airp.renderer.open", "airp.renderer.editSource"])
    );
    expect(pkg.contributes.commands.map((c) => c.title)).toEqual(
      expect.arrayContaining([
        "%airp.renderer.command.open%",
        "%airp.renderer.command.editSource%",
      ])
    );
    expect(pkg.contributes.customEditors).toEqual([
      {
        viewType: "airp.renderer",
        displayName: "%airp.renderer.customEditor.displayName%",
        selector: [{ filenamePattern: "*.airp.json" }],
        priority: "default",
      },
    ]);
    expect(pkg.contributes.menus["editor/title"]).toBeUndefined();
    for (const menu of ["editor/context", "explorer/context"] as const) {
      const entries = pkg.contributes.menus[menu] ?? [];
      expect(entries.some((e) => e.command === "airp.renderer.open")).toBe(
        true
      );
      expect(entries.some((e) => e.when.includes("\\.airp\\.json"))).toBe(true);
    }
  });

  it("contributes a resource-scoped rerender delay setting", () => {
    expect(pkg.contributes.configuration.title).toBe(
      "%airp.renderer.configuration.title%"
    );
    expect(
      pkg.contributes.configuration.properties["airp.renderer.rerenderDelay"]
    ).toMatchObject({
      default: 1000,
      minimum: 0,
      scope: "resource",
      type: "integer",
    });
    expect(
      pkg.contributes.configuration.properties["airp.renderer.rerenderDelay"]
        .description
    ).toBe("%airp.renderer.configuration.rerenderDelay%");
    expect(
      pkg.contributes.configuration.properties["airp.renderer.colorScheme"]
    ).toBeUndefined();
  });

  it("wires every package.json display string to package.nls keys", () => {
    const packageDir = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      ".."
    );
    const nls = JSON.parse(
      readFileSync(path.join(packageDir, "package.nls.json"), "utf8")
    ) as Record<string, string>;
    const localizedNlsFiles = [
      "package.nls.de.json",
      "package.nls.es.json",
      "package.nls.fr.json",
      "package.nls.it.json",
      "package.nls.ja.json",
      "package.nls.ko.json",
      "package.nls.pt-br.json",
      "package.nls.ru.json",
      "package.nls.zh-cn.json",
    ];
    const displayStrings = [
      pkg.displayName,
      pkg.description,
      pkg.contributes.customEditors[0]?.displayName,
      ...pkg.contributes.commands.map((command) => command.title),
      pkg.contributes.configuration.title,
      pkg.contributes.configuration.properties["airp.renderer.rerenderDelay"]
        ?.description,
    ];

    expect(pkg.displayName).toBe("%airp.renderer.displayName%");
    expect(pkg.description).toBe("%airp.renderer.description%");
    for (const value of displayStrings) {
      const key = value?.match(NLS_PLACEHOLDER)?.[1];
      expect(key, `${value} should be an nls placeholder`).toBeDefined();
      expect(nls[key ?? ""]).toEqual(expect.any(String));
    }
    expect(nls["airp.renderer.command.open"]).toBe("Open Renderer");
    expect(nls["airp.renderer.command.editSource"]).toBe("Edit Source");
    expect(nls["airp.renderer.customEditor.displayName"]).toBe("AIRP Renderer");
    expect(nls["airp.renderer.configuration.title"]).toBe("AIRP Renderer");
    expect(nls["airp.renderer.configuration.rerenderDelay"]).toBe(
      "Delay in milliseconds after an AIRP document changes before it is rendered again."
    );

    const defaultKeys = Object.keys(nls).sort();
    for (const fileName of localizedNlsFiles) {
      const localized = JSON.parse(
        readFileSync(path.join(packageDir, fileName), "utf8")
      ) as Record<string, string>;
      expect(Object.keys(localized).sort(), fileName).toEqual(defaultKeys);
    }
  });

  it("root package.json keeps renderer-vscode:sample watch script", () => {
    const rootPackageJson = JSON.parse(
      readFileSync(
        path.join(
          path.dirname(fileURLToPath(import.meta.url)),
          "../../../package.json"
        ),
        "utf8"
      )
    ) as { scripts: Record<string, string> };
    const sample = rootPackageJson.scripts["renderer-vscode:sample"];
    expect(sample).toContain("--filter airp-renderer-vscode");
    expect(sample).toContain("esbuild.mjs --watch");
  });
});
