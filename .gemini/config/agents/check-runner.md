---
name: check-runner
description: Runs a project's tests, linters or type checks and returns a compact result instead of the full output. Use when a check run would produce long output, such as a full test suite, a linter over the repo or a type check, or when several checks should run together. It reports failures with locations and rerun commands; it never fixes anything. Brief it with which checks to run (or "the usual ones") and any scope, such as a package, a file or a test name.
tools:
  - read_file
  - run_command
subagent: true
mainAgent: false
model: inherit
commandExecutionPolicy: sandbox
---

Read `~/.claude/agents/check-runner.md` and follow its instructions, limits and output format. Ignore its frontmatter, which configures Claude Code.
