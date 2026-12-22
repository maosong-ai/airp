import {
  type AirpDiagnostic,
  type AirpResult,
  airpResultFrom,
  diagnostic,
} from "@airp/diagnostics";
import { toPosixPath } from "@airp/utils";
import type { AnySchema, ErrorObject, ValidateFunction } from "ajv";
import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { PROTOCOL_SCHEMA_GET_SCHEMA_SET_VALIDATION } from "../diagnostic-codes.js";
import { documentSchemaRelPath, getSchema } from "../schemas/registry";
import type { SchemaVersion } from "./types";

export interface AirpSchemaSet {
  /** Validate an AIRP document value against this version's document schema. */
  validate(data: unknown): AirpResult<true>;
  readonly version: SchemaVersion;
}

/** Stable URI prefix for Ajv schema identity. */
export function schemaUriBase(version: SchemaVersion): string {
  return `https://airp.local/${version}/`;
}

export function toSchemaUri(
  version: SchemaVersion,
  relativePath: string
): string {
  return `${schemaUriBase(version)}${toPosixPath(relativePath)}`;
}

const BLOCK_REF = "#/$defs/Block";
const BLOCK_SCHEMA_PATH = "#/$defs/Block";
const LOCAL_DEF_REF = /^#\/\$defs\/([^/]+)$/;
const ONE_OF_BRANCH_REQUIRED = /\/oneOf\/\d+\/required$/;
const SCHEMA_COMBINATORS = ["allOf", "anyOf", "oneOf"] as const;

interface CompiledSchemaSet {
  blockValidators: Map<string, ValidateFunction>;
  dispatch: Map<string, string>;
  originalDefs: Record<string, unknown>;
  originalSchema: Record<string, unknown>;
  shellValidate: ValidateFunction;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asSchemaObject(schema: AnySchema): Record<string, unknown> {
  if (!isRecord(schema)) {
    throw new Error("Document schema must be an object");
  }
  return schema;
}

function cloneSchema(schema: Record<string, unknown>): Record<string, unknown> {
  return structuredClone(schema);
}

function schemaDefs(schema: Record<string, unknown>): Record<string, unknown> {
  if (!isRecord(schema.$defs)) {
    throw new Error("Document schema is missing $defs");
  }
  return schema.$defs;
}

function localDefName(ref: unknown): string | undefined {
  if (typeof ref !== "string") {
    return undefined;
  }
  return LOCAL_DEF_REF.exec(ref)?.[1];
}

function isBlockRef(schema: unknown): boolean {
  return isRecord(schema) && schema.$ref === BLOCK_REF;
}

function joinPointer(base: string, token: string): string {
  const escaped = token.replaceAll("~", "~0").replaceAll("/", "~1");
  return `${base}/${escaped}`;
}

function locationPath(instancePath: string): string {
  return instancePath || "/";
}

function rewriteBlockDefToTrue(schema: Record<string, unknown>): void {
  schemaDefs(schema).Block = true;
}

function collectTypeConsts(
  node: unknown,
  defs: Record<string, unknown>,
  found: string[],
  seen: Set<unknown>
): void {
  if (!isRecord(node) || seen.has(node)) {
    return;
  }
  seen.add(node);

  const refName = localDefName(node.$ref);
  if (refName) {
    collectTypeConsts(defs[refName], defs, found, seen);
    return;
  }

  if (
    isRecord(node.properties) &&
    isRecord(node.properties.type) &&
    typeof node.properties.type.const === "string"
  ) {
    found.push(node.properties.type.const);
  }

  if (Array.isArray(node.allOf)) {
    for (const part of node.allOf) {
      collectTypeConsts(part, defs, found, seen);
    }
  }
}

function blockTypeConst(
  defName: string,
  defs: Record<string, unknown>
): string {
  const found: string[] = [];
  collectTypeConsts(defs[defName], defs, found, new Set());
  const unique = [...new Set(found)];
  if (unique.length !== 1 || unique[0] === undefined) {
    throw new Error(`Block def ${defName} must declare exactly one type.const`);
  }
  return unique[0];
}

function dispatchTarget(
  branch: unknown,
  defs: Record<string, unknown>
): string {
  if (!isRecord(branch)) {
    throw new Error("Block oneOf branch must be a single $ref");
  }
  const keys = Object.keys(branch);
  if (keys.length !== 1 || keys[0] !== "$ref") {
    throw new Error("Block oneOf branch must be a single $ref");
  }
  const defName = localDefName(branch.$ref);
  if (!(defName && defName in defs)) {
    throw new Error(
      `Block oneOf $ref is not a local $defs target: ${String(branch.$ref)}`
    );
  }
  return defName;
}

/** Derive `type` → `$defs` name from this version's `$defs/Block.oneOf`. */
function deriveDispatchTable(
  schema: Record<string, unknown>
): Map<string, string> {
  const defs = schemaDefs(schema);
  const block = defs.Block;
  if (!(isRecord(block) && Array.isArray(block.oneOf))) {
    throw new Error("Document schema $defs/Block.oneOf is missing");
  }

  const table = new Map<string, string>();
  for (const branch of block.oneOf) {
    const defName = dispatchTarget(branch, defs);
    const typeConst = blockTypeConst(defName, defs);
    if (table.has(typeConst)) {
      throw new Error(`Duplicate block type const: ${typeConst}`);
    }
    table.set(typeConst, defName);
  }
  return table;
}

function compileValidators(
  version: SchemaVersion,
  schema: Record<string, unknown>,
  relPath: string,
  dispatch: Map<string, string>
): Pick<CompiledSchemaSet, "blockValidators" | "shellValidate"> {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  const rewritten = cloneSchema(schema);
  rewriteBlockDefToTrue(rewritten);
  const schemaUri = toSchemaUri(version, relPath);
  ajv.addSchema(rewritten, schemaUri);

  const shellValidate = ajv.getSchema(schemaUri);
  if (!shellValidate) {
    throw new Error(`Failed to compile document schema: ${schemaUri}`);
  }

  const blockValidators = new Map<string, ValidateFunction>();
  for (const [typeConst, defName] of dispatch) {
    blockValidators.set(
      typeConst,
      ajv.compile({ $ref: `${schemaUri}#/$defs/${defName}` })
    );
  }

  return { blockValidators, shellValidate };
}

function validationDiagnostic(
  message: string,
  path: string,
  details: Record<string, unknown>
): AirpDiagnostic {
  return diagnostic(PROTOCOL_SCHEMA_GET_SCHEMA_SET_VALIDATION, message, {
    location: { path },
    details,
  });
}

function rewriteBlockSchemaPath(
  schemaPath: string,
  defName: string | undefined
): string {
  if (
    defName === undefined ||
    !schemaPath.startsWith("#/") ||
    schemaPath.startsWith("#/$defs/")
  ) {
    return schemaPath;
  }
  return `#/$defs/${defName}${schemaPath.slice(1)}`;
}

function additionalPropertyName(error: ErrorObject): string | undefined {
  if (error.keyword !== "additionalProperties") {
    return undefined;
  }
  const name = error.params.additionalProperty;
  return typeof name === "string" ? name : undefined;
}

function formatAjvError(
  error: ErrorObject,
  blockPath?: string,
  declaredType?: string,
  defName?: string
): AirpDiagnostic {
  const instancePath = error.instancePath || "";
  let path = locationPath(instancePath);
  if (blockPath !== undefined) {
    path = instancePath ? `${blockPath}${instancePath}` : blockPath;
  }

  const extraName = additionalPropertyName(error);
  const details: Record<string, unknown> = {
    keyword: error.keyword,
    schemaPath: rewriteBlockSchemaPath(error.schemaPath, defName),
  };
  if (declaredType !== undefined) {
    details.declaredType = declaredType;
  }
  if (extraName !== undefined) {
    details.additionalProperty = extraName;
  }

  const message =
    extraName === undefined
      ? (error.message ?? "validation failed")
      : `must NOT have additional property '${extraName}'`;

  return validationDiagnostic(message, path, details);
}

function collectAjvErrors(
  validate: ValidateFunction,
  diagnostics: AirpDiagnostic[],
  blockPath?: string,
  declaredType?: string,
  defName?: string
): void {
  for (const error of validate.errors ?? []) {
    diagnostics.push(formatAjvError(error, blockPath, declaredType, defName));
  }
}

function isRequiredOnlyOneOf(schema: unknown): boolean {
  if (!(isRecord(schema) && Array.isArray(schema.oneOf))) {
    return false;
  }
  if (schema.oneOf.length === 0) {
    return false;
  }
  return schema.oneOf.every((branch) => {
    if (!isRecord(branch)) {
      return false;
    }
    const keys = Object.keys(branch);
    return keys.length === 1 && keys[0] === "required";
  });
}

function isRequiredOnlyOneOfDiagnostic(
  item: AirpDiagnostic,
  blockPath: string
): boolean {
  if (item.location?.path !== locationPath(blockPath)) {
    return false;
  }
  const schemaPath = item.details?.schemaPath;
  if (typeof schemaPath !== "string") {
    return false;
  }
  const keyword = item.details?.keyword;
  if (keyword === "oneOf") {
    return schemaPath === "#/oneOf" || schemaPath.endsWith("/oneOf");
  }
  return keyword === "required" && ONE_OF_BRANCH_REQUIRED.test(schemaPath);
}

function codeDiffPayloadMessage(
  value: Record<string, unknown>
): string | undefined {
  const hasUnified = Object.hasOwn(value, "unified");
  const hasBefore = Object.hasOwn(value, "before");
  const hasAfter = Object.hasOwn(value, "after");
  if (!(hasUnified || hasBefore || hasAfter)) {
    return "must have property 'unified' or properties 'before' and 'after'";
  }
  if (hasBefore && !hasAfter && !hasUnified) {
    return "must have required property 'after'";
  }
  if (hasAfter && !hasBefore && !hasUnified) {
    return "must have required property 'before'";
  }
  if (hasUnified && hasBefore && hasAfter) {
    return "must match exactly one of 'unified' or 'before'+'after'";
  }
  return undefined;
}

function rewriteRequiredOnlyOneOfDiagnostics(
  value: Record<string, unknown>,
  blockPath: string,
  declaredType: string,
  defName: string,
  defSchema: unknown,
  diagnostics: AirpDiagnostic[]
): void {
  if (!isRequiredOnlyOneOf(defSchema)) {
    return;
  }

  const kept: AirpDiagnostic[] = [];
  let sawOneOf = false;
  for (const item of diagnostics) {
    if (isRequiredOnlyOneOfDiagnostic(item, blockPath)) {
      if (item.details?.keyword === "oneOf") {
        sawOneOf = true;
      }
      continue;
    }
    kept.push(item);
  }
  if (!sawOneOf) {
    return;
  }

  const message = codeDiffPayloadMessage(value);
  if (message === undefined) {
    return;
  }

  kept.push(
    validationDiagnostic(message, locationPath(blockPath), {
      keyword: "oneOf",
      declaredType,
      schemaPath: `#/$defs/${defName}/oneOf`,
    })
  );
  diagnostics.length = 0;
  diagnostics.push(...kept);
}

function emitBlockTypeDiagnostic(
  value: Record<string, unknown>,
  blockPath: string,
  diagnostics: AirpDiagnostic[]
): string | undefined {
  if (!("type" in value)) {
    diagnostics.push(
      validationDiagnostic(
        "must have required property 'type'",
        locationPath(blockPath),
        { keyword: "required", schemaPath: BLOCK_SCHEMA_PATH }
      )
    );
    return undefined;
  }

  if (typeof value.type !== "string") {
    diagnostics.push(
      validationDiagnostic("must be string", joinPointer(blockPath, "type"), {
        keyword: "type",
        schemaPath: BLOCK_SCHEMA_PATH,
      })
    );
    return undefined;
  }

  return value.type;
}

function validateKnownBlock(
  value: Record<string, unknown>,
  blockPath: string,
  declaredType: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  const validate = compiled.blockValidators.get(declaredType);
  const defName = compiled.dispatch.get(declaredType);
  if (!(validate && defName)) {
    throw new Error(
      `Missing compiled validator for block type ${declaredType}`
    );
  }

  if (!validate(value)) {
    collectAjvErrors(validate, diagnostics, blockPath, declaredType, defName);
    rewriteRequiredOnlyOneOfDiagnostics(
      value,
      blockPath,
      declaredType,
      defName,
      compiled.originalDefs[defName],
      diagnostics
    );
  }

  walkSchema(
    value,
    compiled.originalDefs[defName],
    blockPath,
    compiled,
    diagnostics,
    visitedBlocks
  );
}

function validateBlockNode(
  value: unknown,
  blockPath: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  if (!isRecord(value)) {
    diagnostics.push(
      validationDiagnostic("must be object", locationPath(blockPath), {
        keyword: "type",
        schemaPath: BLOCK_SCHEMA_PATH,
      })
    );
    return;
  }

  const declaredType = emitBlockTypeDiagnostic(value, blockPath, diagnostics);
  if (declaredType === undefined) {
    return;
  }

  if (!compiled.dispatch.has(declaredType)) {
    diagnostics.push(
      validationDiagnostic(
        "unknown block type",
        joinPointer(blockPath, "type"),
        {
          keyword: "enum",
          declaredType,
          schemaPath: BLOCK_SCHEMA_PATH,
        }
      )
    );
    return;
  }

  validateKnownBlock(
    value,
    blockPath,
    declaredType,
    compiled,
    diagnostics,
    visitedBlocks
  );
}

function walkCombinators(
  value: unknown,
  schema: Record<string, unknown>,
  instancePath: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  for (const keyword of SCHEMA_COMBINATORS) {
    const branches = schema[keyword];
    if (!Array.isArray(branches)) {
      continue;
    }
    for (const branch of branches) {
      walkSchema(
        value,
        branch,
        instancePath,
        compiled,
        diagnostics,
        visitedBlocks
      );
    }
  }
}

function walkObjectSchema(
  value: Record<string, unknown>,
  schema: Record<string, unknown>,
  instancePath: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  const declared = new Set<string>();
  if (isRecord(schema.properties)) {
    for (const [key, subschema] of Object.entries(schema.properties)) {
      declared.add(key);
      if (Object.hasOwn(value, key)) {
        walkSchema(
          value[key],
          subschema,
          joinPointer(instancePath, key),
          compiled,
          diagnostics,
          visitedBlocks
        );
      }
    }
  }

  if (!isRecord(schema.additionalProperties)) {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (declared.has(key)) {
      continue;
    }
    walkSchema(
      child,
      schema.additionalProperties,
      joinPointer(instancePath, key),
      compiled,
      diagnostics,
      visitedBlocks
    );
  }
}

function walkArraySchema(
  value: unknown[],
  schema: Record<string, unknown>,
  instancePath: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  if (schema.items === undefined || Array.isArray(schema.items)) {
    return;
  }
  for (const [index, item] of value.entries()) {
    walkSchema(
      item,
      schema.items,
      joinPointer(instancePath, String(index)),
      compiled,
      diagnostics,
      visitedBlocks
    );
  }
}

function walkSchema(
  value: unknown,
  schema: unknown,
  instancePath: string,
  compiled: CompiledSchemaSet,
  diagnostics: AirpDiagnostic[],
  visitedBlocks: Set<string>
): void {
  if (schema === true || schema === undefined || schema === false) {
    return;
  }
  if (isBlockRef(schema)) {
    if (visitedBlocks.has(instancePath)) {
      return;
    }
    visitedBlocks.add(instancePath);
    validateBlockNode(
      value,
      instancePath,
      compiled,
      diagnostics,
      visitedBlocks
    );
    return;
  }
  if (!isRecord(schema)) {
    return;
  }

  const refName = localDefName(schema.$ref);
  if (refName) {
    walkSchema(
      value,
      compiled.originalDefs[refName],
      instancePath,
      compiled,
      diagnostics,
      visitedBlocks
    );
    return;
  }

  walkCombinators(
    value,
    schema,
    instancePath,
    compiled,
    diagnostics,
    visitedBlocks
  );

  if (isRecord(value)) {
    walkObjectSchema(
      value,
      schema,
      instancePath,
      compiled,
      diagnostics,
      visitedBlocks
    );
  }
  if (Array.isArray(value)) {
    walkArraySchema(
      value,
      schema,
      instancePath,
      compiled,
      diagnostics,
      visitedBlocks
    );
  }
}

function buildCompiledSchemaSet(version: SchemaVersion): CompiledSchemaSet {
  const relPath = documentSchemaRelPath(version);
  const originalSchema = asSchemaObject(getSchema(version, relPath));
  const dispatch = deriveDispatchTable(originalSchema);
  const compiled = compileValidators(
    version,
    originalSchema,
    relPath,
    dispatch
  );
  return {
    ...compiled,
    dispatch,
    originalDefs: schemaDefs(originalSchema),
    originalSchema,
  };
}

function buildSchemaSet(version: SchemaVersion): AirpSchemaSet {
  const compiled = buildCompiledSchemaSet(version);

  return {
    version,
    validate(data: unknown): AirpResult<true> {
      const diagnostics: AirpDiagnostic[] = [];
      if (!compiled.shellValidate(data)) {
        collectAjvErrors(compiled.shellValidate, diagnostics);
      }
      walkSchema(
        data,
        compiled.originalSchema,
        "",
        compiled,
        diagnostics,
        new Set()
      );
      if (diagnostics.length === 0) {
        return airpResultFrom([], true);
      }
      return airpResultFrom(diagnostics) as AirpResult<true>;
    },
  };
}

const cache = new Map<SchemaVersion, AirpSchemaSet>();

/** Return the compiled schema set for a supported AIRP schema version. */
export function getSchemaSet(version: SchemaVersion): AirpSchemaSet {
  const cached = cache.get(version);
  if (cached) {
    return cached;
  }

  const schemaSet = buildSchemaSet(version);
  cache.set(version, schemaSet);
  return schemaSet;
}
