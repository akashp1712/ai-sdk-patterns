import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import JSZip from "jszip";
import { composePatterns } from "../lib/compose";
import { createArchive } from "../lib/download";
import { labGuides, type GuidedLab } from "../lib/lab-guides";

const labs = Object.keys(labGuides) as GuidedLab[];
for (const ids of [...labs.map((id) => [id]), labs]) {
  test(`downloaded app: ${ids.join(" + ")}`, async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "lab-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const files = composePatterns(ids);
    assert.equal(new Set(files.map((f) => f.path)).size, files.length);
    const archive = await createArchive(files);
    const zip = await JSZip.loadAsync(await archive.generateAsync({ type: "nodebuffer" }));
    for (const file of Object.values(zip.files)) {
      if (file.dir) continue;
      const dest = join(dir, file.name);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, await file.async("nodebuffer"));
    }

    // Only declared packages are visible. Use the checkout's locked versions.
    const manifest = JSON.parse(await zip.file("package.json")!.async("string"));
    for (const dep of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
      const dest = join(dir, "node_modules", dep);
      mkdirSync(dirname(dest), { recursive: true });
      symlinkSync(resolve("node_modules", dep), dest, "junction");
    }
    assert.equal(JSON.parse(await zip.file("tsconfig.json")!.async("string")).compilerOptions.strict, true);
    execFileSync(process.execPath, [resolve("node_modules/typescript/bin/tsc"), "--noEmit"], {
      cwd: dir, stdio: "inherit",
    });

    for (const id of ids) {
      const page = ids.length === 1 ? "app/page.tsx" : `app/${id}/page.tsx`;
      const code = await zip.file(page)!.async("string");
      const api = code.match(/api: "(\/api\/[^"]+)"/)?.[1];
      assert.ok(api);
      const route = `app${api}/route.ts`;
      assert.ok(zip.file(route), route);
      execFileSync(process.execPath, [
        "--import", import.meta.resolve("tsx"), resolve("scripts/exercise-route.ts"), id, route,
      ], {
        cwd: dir,
        env: { NODE_ENV: "test", DEFAULT_MODEL: "test/mock" },
        stdio: "inherit",
      });
    }
  });
}
