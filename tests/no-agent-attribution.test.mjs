import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { attributionReason, splitCommands } from "../.claude/hooks/no-agent-attribution.mjs";

const footer = "🤖 Generated with [Claude Code](https://claude.com/claude-code)";
const trailer = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

// The command that opened playdribble/infrastructure-data#255 on 2026-12-21, shortened.
const pr255 = `gh pr create --draft --base main --title "DE-569: import the prod and staging Dagster+ deployments" --body-file - <<'EOF'
[DE-569](https://linear.app/midnite/issue/DE-569/import-the-prod-and-staging-deployments): bring the hand-created \`staging\` and \`prod\` Dagster+ deployments under Terraform.

${footer}
EOF`;

const dir = mkdtempSync(join(tmpdir(), "no-agent-attribution-"));
mkdirSync(join(dir, "sub"));
writeFileSync(join(dir, "dirty.md"), `Summary.\n\n${trailer}\n`);
writeFileSync(join(dir, "footer.md"), `Summary.\n\n${footer}\n`);
writeFileSync(join(dir, "clean.md"), "Summary.\n");
writeFileSync(join(dir, "sub", "m.txt"), `Summary.\n\n${trailer}\n`);

const allowed = [
  "git commit -q -F - <<'EOF'\nDE-570: import the prod Dagster+ concurrency pools\n\nBrings the hand-set prod pools under Terraform.\nEOF",
  pr255.replace(`\n${footer}\n`, "\n"),
  "gh pr create --title t --body-file clean.md",
  "git status",
  "git log --format=%B -1",
  // Reads and searches that mention the lines.
  `gh pr view 255 --json body -q .body | grep -c '${footer}'`,
  `grep -rn "${footer}" ~/.claude`,
  `echo "${trailer}"`,
  "gh api repos/o/r/commits --jq '.[].commit.message' | grep 'Co-Authored-By: Claude'",
  `gh pr view 1 --json body | grep '${footer}' && gh pr edit 1 --add-label x`,
  'git cat-file commit HEAD | grep -i "co-authored-by: claude"',
  "git log --grep commit | grep 'Co-Authored-By: Claude'",
  `git rev-parse HEAD^{commit} && grep -n "${footer}" README.md`,
  "gh api repos/o/r/pulls/1",
  `gh api graphql -f query='query{search(query:"Co-Authored-By: Claude",type:ISSUE,first:5){issueCount}}'`,
  `gh api -X GET search/issues -f q='"Co-Authored-By: Claude"'`,
  // Prose that only names the lines.
  'git commit -m "Add hook blocking Co-Authored-By: Claude trailers"',
  'gh issue create --title "Hook" --body "Block the Generated with [Claude Code] footer"',
  // Writing a fixture that contains the lines is not publishing.
  `cat > ${join(dir, "fixture.md")} <<'EOF'\n${trailer}\nEOF\ngit commit -m "Add fixture"`,
];

const blocked = [
  [pr255, /Generated with \[Claude Code\]/],
  [`git commit -m "Fix" -m "${trailer}"`, /Co-Authored-By: Claude/],
  ["git commit -m 'x' -m 'Co-authored-by: Someone <noreply@anthropic.com>'", /noreply@anthropic\.com/],
  [`gh pr comment 12 --body "Done.\n\n${footer}"`, /Generated with/],
  [`git -C repo commit -m "x\n\n${trailer}"`, /Co-Authored-By: Claude/],
  [`git commit -m $'x\\n\\n${trailer}'`, /Co-Authored-By: Claude/],
  ['git commit --trailer "Co-Authored-By=Claude <noreply@anthropic.com>" -m x', /Co-Authored-By/],
  [`git merge --no-ff -m "Merge\n\n${trailer}" feat`, /Co-Authored-By: Claude/],
  [`git tag -a v1 -m "v1\n\n${trailer}"`, /Co-Authored-By: Claude/],
  [`cd ${dir} && git commit -m x && gh pr create --title t --body-file footer.md`, /Generated with/],
  [`gh pr create --title t --body "$(cat ${join(dir, "dirty.md")})"`, /Co-Authored-By: Claude/],
  [`git commit -m "$(cat ${join(dir, "dirty.md")})"`, /Co-Authored-By: Claude/],
  [`git commit -m "\`cat ${join(dir, "dirty.md")}\`"`, /Co-Authored-By: Claude/],
  [`git commit -F - < ${join(dir, "dirty.md")}`, /Co-Authored-By: Claude/],
  [`cat ${join(dir, "dirty.md")} | git commit -F -`, /Co-Authored-By: Claude/],
  [`gh api repos/o/r/issues/1/comments -F body=@${join(dir, "footer.md")}`, /Generated with/],
  [`gh api repos/o/r/pulls/1 -X PATCH --input ${join(dir, "footer.md")}`, /Generated with/],
  [`gh release create v1 --notes-file ${join(dir, "footer.md")}`, /Generated with/],
  [`gh api graphql -f query='mutation{addComment(input:{subjectId:"x",body:"${footer}"}){clientMutationId}}'`, /Generated with/],
  [`cd ${join(dir, "sub")} && git commit -F m.txt`, /Co-Authored-By: Claude/],
  [`git commit -F${join(dir, "dirty.md")}`, /Co-Authored-By: Claude/],
  [`cat > ${join(dir, "new-body.md")} <<'EOF'\nSummary.\n\n${footer}\nEOF\ngh pr create --title t --body-file ${join(dir, "new-body.md")}`, /Generated with/],
  [`cd ${dir} && tee new-msg.txt >/dev/null <<'EOF'\nFix\n\n${trailer}\nEOF\ngit commit -F new-msg.txt`, /Co-Authored-By: Claude/],
  [`git -C ${join(dir, "sub")} commit -F m.txt`, /Co-Authored-By: Claude/],
];

test("commands without agent attribution pass", () => {
  for (const command of allowed) assert.equal(attributionReason(command, dir), null, command);
});

test("commits, PRs and releases with agent attribution are blocked", () => {
  for (const [command, reason] of blocked) assert.match(attributionReason(command, dir) ?? "", reason, command);
});

test("heredoc bodies stay with the command that opened them", () => {
  const segments = splitCommands("git commit -F - <<'EOF'\na | b; c\nEOF\necho done | cat");
  assert.deepEqual(segments.map((s) => s.text.trim()), ["git commit -F - <<'EOF'", "echo done", "cat"]);
  assert.equal(segments[0].heredoc, "a | b; c\n");
  assert.deepEqual(segments.map((s) => s.piped), [false, false, true]);
});

test("the hook denies with a reason and passes clean commands", () => {
  const hook = fileURLToPath(new URL("../.claude/hooks/no-agent-attribution.mjs", import.meta.url));
  const run = (input) => spawnSync("node", [hook], { input, encoding: "utf8" });
  const bash = (command) => run(JSON.stringify({ tool_name: "Bash", tool_input: { command }, cwd: dir }));
  const denied = bash(pr255);
  assert.equal(denied.status, 0);
  const output = JSON.parse(denied.stdout).hookSpecificOutput;
  assert.equal(output.permissionDecision, "deny");
  assert.match(output.permissionDecisionReason, /Remove the line/);
  assert.equal(bash("git status").stdout, "");
  for (const input of ["not json", "null", "{}", "[]"]) {
    const result = run(input);
    assert.equal(result.status, 0, input);
    assert.equal(result.stdout, "", input);
  }
});
