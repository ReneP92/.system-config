import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { lstatSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

const repo = resolve(import.meta.dirname, "..");
const signingSrc = join(repo, ".config/git/signing");
const signingKey = execFileSync("git", ["config", "--file", signingSrc, "user.signingkey"], { encoding: "utf8" }).trim();

let home;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "git-signing-test-"));
});

afterEach(() => {
  rmSync(home, { recursive: true, force: true });
});

const keyPath = () => signingKey.replace(/^~(?=\/)/, home);

function createKey() {
  const pub = keyPath();
  mkdirSync(dirname(pub), { recursive: true });
  execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-f", pub.replace(/\.pub$/, "")]);
}

function link(src, rel) {
  mkdirSync(dirname(join(home, rel)), { recursive: true });
  symlinkSync(src, join(home, rel));
}

function bootstrapDryRun() {
  const result = spawnSync("bash", [join(repo, "bootstrap.sh"), "--no-brew", "--dry-run"], {
    cwd: repo,
    env: { ...process.env, HOME: home },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function commitInFreshRepo() {
  const dir = join(home, "work");
  mkdirSync(dir);
  const env = { PATH: process.env.PATH, HOME: home, GIT_CONFIG_NOSYSTEM: "1" };
  execFileSync("git", ["init", "-q"], { cwd: dir, env });
  const commit = spawnSync("git", ["commit", "-q", "--allow-empty", "-m", "probe"], { cwd: dir, env, encoding: "utf8" });
  assert.equal(commit.status, 0, commit.stderr);
  return execFileSync("git", ["cat-file", "-p", "HEAD"], { cwd: dir, env, encoding: "utf8" });
}

test("signing file names its key with a home-relative path", () => {
  assert.match(signingKey, /^~\/.+\.pub$/);
});

test("bootstrap links git signing when the signing key exists", () => {
  createKey();
  assert.match(bootstrapDryRun(), /link:\s+~\/\.config\/git\/signing -> .*\/\.config\/git\/signing/);
});

test("bootstrap skips git signing when the signing key is missing", () => {
  const out = bootstrapDryRun();
  assert.match(out, /skip:\s+~\/\.config\/git\/signing \(signing key .* not found, commits stay unsigned\)/);
  assert.doesNotMatch(out, /link:\s+~\/\.config\/git\/signing/);
});

test("bootstrap removes its signing link once the key is gone", () => {
  link(signingSrc, ".config/git/signing");
  assert.match(bootstrapDryRun(), /unlink:\s+~\/\.config\/git\/signing/);
  assert.ok(lstatSync(join(home, ".config/git/signing")).isSymbolicLink(), "dry run must keep the link");
});

test("commits are unsigned without the signing include and signed with it", () => {
  link(join(repo, ".gitconfig"), ".gitconfig");
  assert.doesNotMatch(commitInFreshRepo(), /^gpgsig /m);

  rmSync(join(home, "work"), { recursive: true, force: true });
  createKey();
  link(signingSrc, ".config/git/signing");
  assert.match(commitInFreshRepo(), /^gpgsig -----BEGIN SSH SIGNATURE-----/m);
});
