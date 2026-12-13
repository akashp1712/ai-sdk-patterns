import assert from "node:assert/strict";
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import JSZip from "jszip";
import { composePatterns } from "../lib/compose";
import { createArchive } from "../lib/download";

// Reopen the download in isolation. Only link packages declared in its manifest.
export async function extractProject(dir: string, ids: string[]) {
  const files = composePatterns(ids);
  assert.equal(new Set(files.map((f) => f.path)).size, files.length, dir + " has duplicate paths");
  const archive = await createArchive(files);
  const zip = await JSZip.loadAsync(await archive.generateAsync({ type: "nodebuffer" }));
  for (const file of Object.values(zip.files)) {
    if (file.dir) continue;
    const path = join(dir, file.name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, await file.async("nodebuffer"));
  }
  const manifest = JSON.parse(await zip.file("package.json")!.async("string"));
  for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
    assert.ok(existsSync(resolve("node_modules", name)), "Missing dependency " + name);
    const dest = join(dir, "node_modules", name);
    mkdirSync(dirname(dest), { recursive: true });
    symlinkSync(resolve("node_modules", name), dest, "junction");
  }
  const config = JSON.parse(await zip.file("tsconfig.json")!.async("string"));
  assert.equal(config.compilerOptions.strict, true);
  return { zip, config };
}
