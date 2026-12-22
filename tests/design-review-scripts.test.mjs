import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const skill = resolve(import.meta.dirname, "../.claude/skills/design-review");
const notice = readFileSync(join(skill, "NOTICE.txt"), "utf8");
const pinned = [...notice.matchAll(/sha256 ([0-9a-f]{64})  (scripts\/\S+)/g)].map(([, sha, path]) => ({ sha, path }));

test("design-review vendors the upstream sweep scripts unmodified", () => {
  assert.deepEqual(pinned.map((p) => p.path).sort(), ["scripts/measure.js", "scripts/sweep.mjs"]);
  for (const { sha, path } of pinned) {
    const actual = createHash("sha256").update(readFileSync(join(skill, path))).digest("hex");
    assert.equal(actual, sha, `${path} differs from the upstream copy recorded in NOTICE.txt`);
  }
});

test("design-review sweep scripts parse", () => {
  for (const { path } of pinned) {
    const result = spawnSync(process.execPath, ["--check", join(skill, path)], { encoding: "utf8" });
    assert.equal(result.status, 0, `${path}: ${result.stderr}`);
  }
});
