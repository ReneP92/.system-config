import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, test } from "node:test";

const repo = resolve(import.meta.dirname, "..");
const skillsDir = join(repo, ".claude/skills");
const bootstrapScript = join(repo, "bootstrap.sh");
const antigravityBodyLimitBytes = 24000;

function parseFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  assert.ok(match, "expected YAML frontmatter delimited by ---");
  const fields = {};
  let currentListKey = null;
  for (const line of match[1].split("\n")) {
    if (currentListKey && /^\s+-\s+(.+)$/.test(line)) {
      fields[currentListKey].push(line.replace(/^\s+-\s+/, "").trim());
      continue;
    }
    currentListKey = null;
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    if (rawValue === "") {
      fields[key] = [];
      currentListKey = key;
    } else {
      fields[key] = rawValue.trim();
    }
  }
  return { fields, body: match[2] };
}

const skillNames = readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

let home;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "skills-bootstrap-test-"));
});

afterEach(() => {
  rmSync(home, { recursive: true, force: true });
});

function runBootstrap(args) {
  return spawnSync("bash", [bootstrapScript, ...args], {
    cwd: repo,
    env: { ...process.env, HOME: home },
    encoding: "utf8",
  });
}

test("all shared skills satisfy Antigravity SKILL.md metadata and body limits", () => {
  assert.ok(skillNames.length > 0, "expected at least one shared skill");
  for (const name of skillNames) {
    const skillPath = join(skillsDir, name, "SKILL.md");
    assert.ok(existsSync(skillPath), `missing SKILL.md for ${name}`);
    const { fields, body } = parseFrontmatter(readFileSync(skillPath, "utf8"));
    assert.equal(fields.name, name, `${name}/SKILL.md frontmatter name must match folder`);
    assert.ok(
      typeof fields.description === "string" && fields.description.length > 0,
      `${name}/SKILL.md requires non-empty description`,
    );
    const bodyBytes = Buffer.byteLength(body, "utf8");
    assert.ok(
      bodyBytes <= antigravityBodyLimitBytes,
      `${name}/SKILL.md body is ${bodyBytes} bytes (exceeds ${antigravityBodyLimitBytes})`,
    );
  }
});

test("Antigravity fresh-eyes-reviewer adapter uses valid read-only configuration", () => {
  const agentPath = join(repo, ".gemini/config/agents/fresh-eyes-reviewer.md");
  const { fields } = parseFrontmatter(readFileSync(agentPath, "utf8"));
  assert.equal(fields.name, "fresh-eyes-reviewer");
  assert.ok(typeof fields.description === "string" && fields.description.length > 0);
  assert.equal(fields.subagent, "true");
  assert.equal(fields.mainAgent, "false");
  assert.equal(fields.commandExecutionPolicy, "sandbox");
  assert.deepEqual(fields.tools, ["read_file", "run_command"]);
});

test("bootstrap.sh --skills-only links Antigravity skills and subagent while preserving unmanaged items", () => {
  const customSkill = join(home, ".gemini/config/skills/custom-skill");
  mkdirSync(customSkill, { recursive: true });
  writeFileSync(join(customSkill, "SKILL.md"), "---\nname: custom-skill\ndescription: Custom\n---\n");

  const collidingSkill = join(home, ".gemini/config/skills/eng-review");
  mkdirSync(collidingSkill, { recursive: true });
  writeFileSync(join(collidingSkill, "SKILL.md"), "old");

  const first = runBootstrap(["--skills-only"]);
  assert.equal(first.status, 0, first.stderr);

  for (const name of skillNames) {
    const agyLink = join(home, ".gemini/config/skills", name);
    assert.ok(lstatSync(agyLink).isSymbolicLink(), `expected symlink at ${agyLink}`);
    assert.equal(readlinkSync(agyLink), join(skillsDir, name));

    const claudeLink = join(home, ".claude/skills", name);
    assert.ok(lstatSync(claudeLink).isSymbolicLink(), `expected symlink at ${claudeLink}`);
    assert.equal(readlinkSync(claudeLink), join(skillsDir, name));
  }

  assert.equal(existsSync(join(home, ".gemini/config/skills/NOTICE.txt")), false);
  assert.equal(existsSync(join(home, ".gemini/config/skills/LICENSE.txt")), false);

  const reviewerLink = join(home, ".gemini/config/agents/fresh-eyes-reviewer.md");
  assert.ok(lstatSync(reviewerLink).isSymbolicLink());
  assert.equal(readlinkSync(reviewerLink), join(repo, ".gemini/config/agents/fresh-eyes-reviewer.md"));

  assert.equal(lstatSync(customSkill).isSymbolicLink(), false);
  assert.ok(existsSync(join(customSkill, "SKILL.md")));

  const backupDirs = readdirSync(join(home, ".dotfiles-backup"));
  assert.equal(backupDirs.length, 1);
  assert.ok(existsSync(join(home, ".dotfiles-backup", backupDirs[0], ".gemini/config/skills/eng-review/SKILL.md")));

  const second = runBootstrap(["--skills-only"]);
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /Done: 0 linked, \d+ skipped, 0 backed up/);
});

test("bootstrap.sh --no-brew --dry-run schedules global AGENTS.md and Antigravity agent links", () => {
  const result = runBootstrap(["--no-brew", "--dry-run"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /link:\s+~\/AGENTS\.md -> .*\/AGENTS\.md/);
  assert.match(result.stdout, /link:\s+~\/\.claude\/CLAUDE\.md -> .*\/AGENTS\.md/);
  assert.match(result.stdout, /link:\s+~\/\.gemini\/config\/AGENTS\.md -> .*\/AGENTS\.md/);
  assert.match(
    result.stdout,
    /link:\s+~\/\.gemini\/config\/agents\/fresh-eyes-reviewer\.md -> .*\/\.gemini\/config\/agents\/fresh-eyes-reviewer\.md/,
  );
  for (const name of skillNames) {
    assert.match(result.stdout, new RegExp(`link:\\s+~/\\.gemini/config/skills/${name} -> `));
  }
});
