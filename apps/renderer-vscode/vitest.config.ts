import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { vitestConfig } from "../../vitest.shared";

const packageDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      vscode: path.join(packageDir, "test", "vscode-stub.ts"),
    },
  },
  test: {
    ...vitestConfig("airp-renderer-vscode"),
    environment: "happy-dom",
  },
});
