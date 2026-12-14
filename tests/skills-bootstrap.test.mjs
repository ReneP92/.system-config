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

const claudeAgentsDir = join(repo, ".claude/agents");
const claudeAgentNames = readdirSync(claudeAgentsDir)
  .filter((file) => file.endsWith(".md"))
  .map((file) => file.slice(0, -".md".length));

// Read-only legwork runs on Sonnet; judgment work stays on Opus.
const agentModelTiers = {
  Explore: "sonnet",
  "check-runner": "sonnet",
  "web-researcher": "sonnet",
  "fresh-eyes-reviewer": "opus",
};

// Explore exists only to move the built-in search agent onto Sonnet, which
// other hosts cannot do, so it has no adapters.
const claudeOnlyAgents = new Set(["Explore"]);
const mirroredAgentNames = claudeAgentNames.filter((name) => !claudeOnlyAgents.has(name));

// Antigravity tool names come from agy's own Claude Code migration mapping
// (Bash -> run_command, WebSearch/WebFetch -> search_web); none of them write.
const antigravityTools = {
  "fresh-eyes-reviewer": ["read_file", "run_command"],
  "check-runner": ["read_file", "run_command"],
  "web-researcher": ["read_file", "search_web"],
};
const claudeWriteTools = new Set(["Edit", "Write", "NotebookEdit", "MultiEdit"]);
const readonlyGuardHook = /PreToolUse:\s*\n\s*- matcher: "Bash"\s*\n\s*hooks:\s*\n\s*- type: command\s*\n\s*command: "node ~\/\.claude\/hooks\/readonly-guard\.mjs"/;
const openCodeEditDenied = /- action: edit\s*\n\s*resource: "\*"\s*\n\s*effect: deny/;

function adapterNames(dir) {
  return readdirSync(join(repo, dir))
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -".md".length))
    .sort();
}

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

test("Claude Code subagents pin the model tier they were assigned", () => {
  assert.deepEqual([...claudeAgentNames].sort(), Object.keys(agentModelTiers).sort());
  for (const name of claudeAgentNames) {
    const { fields } = parseFrontmatter(readFileSync(join(claudeAgentsDir, `${name}.md`), "utf8"));
    assert.equal(fields.name, name, `${name}.md frontmatter name must match its file name`);
    assert.equal(fields.model, agentModelTiers[name], `${name} must run on ${agentModelTiers[name]}`);
  }
});

test("Claude Code subagents are read-only and route Bash through the guard", () => {
  for (const name of claudeAgentNames) {
    const text = readFileSync(join(claudeAgentsDir, `${name}.md`), "utf8");
    const tools = parseFrontmatter(text).fields.tools?.split(",").map((t) => t.trim()) ?? [];
    assert.ok(tools.length > 0, `${name} must list its tools explicitly`);
    for (const tool of tools) assert.ok(!claudeWriteTools.has(tool), `${name} must not get ${tool}`);
    if (tools.includes("Bash")) assert.match(text, readonlyGuardHook, `${name} must run Bash through readonly-guard.mjs`);
  }
});

test("every shared subagent has OpenCode and Antigravity adapters that inherit the host model", () => {
  assert.deepEqual(adapterNames(".config/opencode/agents"), [...mirroredAgentNames].sort());
  assert.deepEqual(adapterNames(".gemini/config/agents"), [...mirroredAgentNames].sort());
  for (const name of mirroredAgentNames) {
    const opencodeText = readFileSync(join(repo, ".config/opencode/agents", `${name}.md`), "utf8");
    const opencode = parseFrontmatter(opencodeText);
    assert.equal(opencode.fields.mode, "subagent", `OpenCode ${name} must be a subagent`);
    assert.equal(opencode.fields.model, undefined, `OpenCode ${name} must not pin a model`);
    assert.match(opencodeText, openCodeEditDenied, `OpenCode ${name} must deny edits`);
    assert.match(opencode.body, new RegExp(`~/\\.claude/agents/${name}\\.md`));

    const agy = parseFrontmatter(readFileSync(join(repo, ".gemini/config/agents", `${name}.md`), "utf8"));
    assert.equal(agy.fields.name, name);
    assert.ok(typeof agy.fields.description === "string" && agy.fields.description.length > 0);
    assert.equal(agy.fields.subagent, "true");
    assert.equal(agy.fields.mainAgent, "false");
    assert.equal(agy.fields.model, "inherit", `Antigravity ${name} must inherit the model`);
    assert.deepEqual(agy.fields.tools, antigravityTools[name], `Antigravity ${name} tool list`);
    if (agy.fields.tools.includes("run_command")) {
      assert.equal(agy.fields.commandExecutionPolicy, "sandbox", `Antigravity ${name} must sandbox commands`);
    }
    assert.match(agy.body, new RegExp(`~/\\.claude/agents/${name}\\.md`));
  }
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

  for (const name of claudeAgentNames) {
    const claudeAgentLink = join(home, ".claude/agents", `${name}.md`);
    assert.ok(lstatSync(claudeAgentLink).isSymbolicLink(), `expected symlink at ${claudeAgentLink}`);
    assert.equal(readlinkSync(claudeAgentLink), join(claudeAgentsDir, `${name}.md`));
  }
  for (const name of mirroredAgentNames) {
    for (const dir of [".gemini/config/agents", ".config/opencode/agents"]) {
      const adapterLink = join(home, dir, `${name}.md`);
      assert.ok(lstatSync(adapterLink).isSymbolicLink(), `expected symlink at ${adapterLink}`);
      assert.equal(readlinkSync(adapterLink), join(repo, dir, `${name}.md`));
    }
  }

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
  for (const name of mirroredAgentNames) {
    assert.match(
      result.stdout,
      new RegExp(`link:\\s+~/\\.gemini/config/agents/${name}\\.md -> .*/\\.gemini/config/agents/${name}\\.md`),
    );
  }
  for (const name of skillNames) {
    assert.match(result.stdout, new RegExp(`link:\\s+~/\\.gemini/config/skills/${name} -> `));
  }
});
