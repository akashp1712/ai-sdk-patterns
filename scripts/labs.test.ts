import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { extractProject } from "./extract-project";
import { labGuides, type GuidedLab } from "../lib/lab-guides";

const labs = Object.keys(labGuides) as GuidedLab[];
const singles = [...labs, "multi-step-agent", "human-in-the-loop", "text-to-sql"];
for (const ids of [...singles.map((id) => [id]), labs]) {
  test(`downloaded app: ${ids.join(" + ")}`, async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "lab-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const { zip } = await extractProject(dir, ids);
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
