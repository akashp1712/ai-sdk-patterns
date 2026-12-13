import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { extractProject } from "./extract-project";
import ts from "typescript";
import { patterns } from "../lib/patterns";
import { sdkPatterns } from "../lib/catalog";

const root = mkdtempSync(join(tmpdir(), "pattern-audit-"));
const cache = new Map<string, ts.SourceFile>();
let failures = 0;

// Read the actual archive with its own tsconfig and only declared dependencies.
async function check(id: string, ids: string[]) {
  const dir = join(root, id);
  const { config } = await extractProject(dir, ids);
  const { options, fileNames, errors } = ts.parseJsonConfigFileContent(config, ts.sys, dir, {}, join(dir, "tsconfig.json"));
  assert.ok(options.strict, id + " must use strict TypeScript");
  const host = ts.createCompilerHost(options);
  const read = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => {
    const cached = cache.get(path);
    if (cached) return cached;
    const source = read(path, ...args);
    if (source?.isDeclarationFile) cache.set(path, source);
    return source;
  };
  const program = ts.createProgram(fileNames, options, host);
  const diagnostics = [...errors, ...ts.getPreEmitDiagnostics(program)];
  console.log(id, diagnostics.length ? `${diagnostics.length} diagnostics` : "OK");
  if (diagnostics.length) {
    failures++;
    console.error(ts.formatDiagnostics(diagnostics, host));
  }
}

try {
  for (const { id } of patterns) await check(id, [id]);
  await check("combined", ["streaming-chat", "structured-output", "tool-calling"]);
  await check("all-sdk", sdkPatterns(patterns).map(({ id }) => id));
  console.log(`${failures} of ${patterns.length + 2} checks with diagnostics`);
  if (failures) process.exitCode = 1;
} finally {
  rmSync(root, { recursive: true, force: true });
}
