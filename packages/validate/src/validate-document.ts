import {
  type AirpDiagnostic,
  airpResultFrom,
  diagnostic,
  withStage,
} from "@airp/diagnostics";
import { hasSchemaVersion } from "@airp/protocol";
import { isRecord } from "@airp/utils";
import {
  VALIDATE_SCHEMA_VERSION_UNSUPPORTED,
  VALIDATE_VALIDATORS_AT_ID_INVALID_PATTERN,
  VALIDATE_VALIDATORS_AT_ID_MISSING,
} from "./diagnostic-codes.js";
import { pipelineFor } from "./registry.js";
import { runValidationPipeline } from "./run-pipeline.js";
import type { ValidationPipeline, ValidationResult } from "./types.js";

const REQUIRED_AT_ID_MESSAGE = "must have required property '@id'";
const AT_ID_SUFFIX = "/@id";

function objectPathFromAtIdPath(idPath: string): string | undefined {
  if (idPath === AT_ID_SUFFIX) {
    return "/";
  }
  if (idPath.endsWith(AT_ID_SUFFIX)) {
    return idPath.slice(0, -AT_ID_SUFFIX.length) || "/";
  }
  return undefined;
}

function isAtIdPath(path: string): boolean {
  return path === AT_ID_SUFFIX || path.endsWith(AT_ID_SUFFIX);
}

function collectDocumentAtIdCoverage(diagnostics: AirpDiagnostic[]): {
  patternPaths: Set<string>;
  requiredObjectPaths: Set<string>;
} {
  const requiredObjectPaths = new Set<string>();
  const patternPaths = new Set<string>();
  for (const item of diagnostics) {
    if (item.stage !== "document") {
      continue;
    }
    const path = item.location?.path;
    if (!path) {
      continue;
    }
    if (item.message === REQUIRED_AT_ID_MESSAGE) {
      requiredObjectPaths.add(path);
    }
    if (item.details?.keyword === "pattern" && isAtIdPath(path)) {
      patternPaths.add(path);
    }
  }
  return { patternPaths, requiredObjectPaths };
}

function isDuplicateAtIdCoverage(
  item: AirpDiagnostic,
  requiredObjectPaths: Set<string>,
  patternPaths: Set<string>
): boolean {
  if (item.stage !== "at-id") {
    return false;
  }
  const path = item.location?.path;
  if (!path) {
    return false;
  }
  if (item.code === VALIDATE_VALIDATORS_AT_ID_MISSING.code) {
    const objectPath = objectPathFromAtIdPath(path);
    return objectPath !== undefined && requiredObjectPaths.has(objectPath);
  }
  if (item.code === VALIDATE_VALIDATORS_AT_ID_INVALID_PATTERN.code) {
    return patternPaths.has(path);
  }
  return false;
}

function dedupeAtIdDiagnostics(
  diagnostics: AirpDiagnostic[]
): AirpDiagnostic[] {
  const { patternPaths, requiredObjectPaths } =
    collectDocumentAtIdCoverage(diagnostics);
  return diagnostics.filter(
    (item) => !isDuplicateAtIdCoverage(item, requiredObjectPaths, patternPaths)
  );
}

function collectValidationDiagnostics(
  stages: import("./types.js").ValidationStageResult[]
): AirpDiagnostic[] {
  const failed = stages.some((stage) => !stage.ok);
  const relevant = failed ? stages.filter((stage) => !stage.ok) : stages;
  return dedupeAtIdDiagnostics(
    relevant.flatMap((stage) => withStage(stage.diagnostics, stage.stage))
  );
}

function unsupportedVersionResult(version: string): ValidationResult {
  return airpResultFrom(
    withStage(
      [
        diagnostic(
          VALIDATE_SCHEMA_VERSION_UNSUPPORTED,
          `Unsupported schemaVersion: ${version}`,
          { location: { path: "/schemaVersion" } }
        ),
      ],
      "schema-version"
    )
  );
}

async function validateWithPipeline(
  document: unknown,
  resolvePipeline: (
    version: import("@airp/protocol").SchemaVersion
  ) => ValidationPipeline
): Promise<ValidationResult> {
  if (!isRecord(document)) {
    // Ajv document gate expects an object; surface via schema-version when possible.
    return unsupportedVersionResult(String(document));
  }

  const version = document.schemaVersion;
  if (typeof version !== "string" || !hasSchemaVersion(version)) {
    return unsupportedVersionResult(
      typeof version === "string" ? version : String(version)
    );
  }

  const stages = await runValidationPipeline(
    document,
    version,
    resolvePipeline(version)
  );
  return airpResultFrom(collectValidationDiagnostics(stages));
}

/** Run the isomorphic validation pipeline (no Mermaid parse). */
export async function validateDocument(
  document: unknown
): Promise<ValidationResult> {
  return await validateWithPipeline(document, pipelineFor);
}

export { validateWithPipeline };
