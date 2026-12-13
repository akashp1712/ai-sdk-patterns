import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import ts from "typescript";
import { gatewayFile, patterns } from "../lib/patterns";
import { composePatterns } from "../lib/compose";

// This broad diagnostic still uses permissive declarations for optional
// integrations. Run test:labs for strict, stub-free checks of the shipped ZIPs.
const root = mkdtempSync(join(tmpdir(), "pattern-audit-"));
const cache = new Map<string, ts.SourceFile>();
let failures = 0;

function check(id: string, files: { path: string; content: string }[]) {
  const dir = join(root, id);
  const sources = files.filter((file) => /\.tsx?$/.test(file.path)).map((file) => {
    const path = join(dir, file.path);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.content);
    return path;
  });
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2017,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.Preserve,
    skipLibCheck: true,
    isolatedModules: true,
    esModuleInterop: true,
    noEmit: true,
    paths: { "@/*": [join(dir, "*")] },
    typeRoots: [resolve("node_modules/@types")],
  };
  // Reuse parsed dependency declarations, never the labs' module resolutions.
  const host = ts.createCompilerHost(options);
  const read = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => {
    const cached = cache.get(path);
    if (cached) return cached;
    const source = read(path, ...args);
    if (source?.isDeclarationFile) cache.set(path, source);
    return source;
  };
  const program = ts.createProgram([...sources, resolve("scripts/pattern-type-stubs.d.ts")], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  console.log(id, diagnostics.length ? `${diagnostics.length} diagnostics` : "OK");
  if (diagnostics.length) {
    failures++;
    console.error(ts.formatDiagnostics(diagnostics, host));
  }
}

try {
  symlinkSync(resolve("node_modules"), join(root, "node_modules"), "junction");
  for (const { id, files } of patterns) {
    check(id, files.some((file) => file.path === gatewayFile.path) ? files : [...files, gatewayFile]);
  }
  check("combined", composePatterns(["streaming-chat", "structured-output", "tool-calling"]));
  console.log(`${failures} of ${patterns.length + 1} checks with diagnostics`);
  if (failures) process.exitCode = 1;
} finally {
  rmSync(root, { recursive: true, force: true });
}
