# global agent instructions

- Never use the em dash "—". Use plain dash "-" instead
- Never add agent attribution: no co-author trailer naming an agent in commits, and no "Generated with ..." footer in PRs, issues or comments
- Never manually modify CHANGELOG.md files or any files that are marked as auto-generated
- When making technical decisions, do not give much weight to development cost.
  Instead, prefer quality, simplicity, robustness, scalability, and long term maintainability.
- When doing bug fixes, always start with reproducing the bug in an E2E setting as closely aligned with how an end user would experience it as possible.
  This makes sure you find the real problem so your fix will actually solve it.
- When end-to-end testing a product, be picky about the UI you see and be obsessed with pixel perfection.
  If something clearly looks off, even if it is not directly related to what you are doing, try to get it fixed along the way.
- Apply that same high standard to engineering excellence: lint, test failures, and test flakiness.
  If you see one, even if it is not caused by what you are working on right now, still get it fixed.
- Don't write comments that narrate what the code does.
  Beyond the doc comments, license headers, tool directives and owned or tracked TODOs a project needs, comment only a constraint, tradeoff or external quirk the code can't express, and prefer a clearer name, type or extracted function over a comment.
- When reporting results, back each claim with its evidence (a command and its output, a `path:line`, a screenshot) or label it as inferred or a guess.
  Never hand me a check you could run yourself.

## Skills

Load the matching skill before starting each task, without waiting for a slash command:

- `office-hours`: Explore a product idea, compare approaches or choose a first experiment.
- `spec`: Turn an idea or bug into requirements, a ticket or testable acceptance criteria.
- `plan-eng-review`: Review a technical plan or architecture before implementation.
- `frontend-craft`: Build or change frontend UI or UX, or choose UI and animation libraries.
- `investigate`: Debug or fix bugs, regressions, flaky behavior or unexpected results.
- `qa`: Test real application behavior end to end across browsers, APIs, CLIs, jobs or webhooks.
- `design-review`: Audit an existing UI for visual quality, responsiveness, accessibility or interaction issues.
- `devex-review`: Evaluate developer onboarding, installation, documentation, CLI help or diagnostics.
- `test-audit`: Assess a test suite for weak assertions, duplicate coverage or flakiness.
- `eng-review`: For code, PR or diff reviews, have the independent reviewer load this skill (see Code reviews).
- `reverse-engineer`: Analyze shipped apps, undocumented APIs or traffic captures, not ordinary source code.
- `careful`: When I ask for extra caution or a review of a potentially destructive operation.
- `correct`: When I correct the same kind of mistake a second time or ask you to prevent a repeat, fix it and propose a check that makes it impossible (architecture, types, a lint, a hook or a test) instead of only adding another written rule.
  Wait for my approval before making the enforcing change.

For visual regressions, start with `investigate`, fix with `frontend-craft` and verify with `design-review`. Before handing off a substantial UI change, load `design-review`; for new or changed interactive flows, load both `design-review` and `qa`. Reuse browser evidence across checks.

Load `ship`, `no-comments` and `verification-setup` only when I explicitly invoke them.

## Sub-agents

- Delegate broad codebase sweeps, independent parallel workstreams, fresh-eyes reviews of a plan, and code reviews (see Code reviews).
- Do not delegate known-file lookups, edits that depend on conversation context, or sequential dependent steps.
- Where these subagents exist, hand test, lint and type-check runs with long output to `check-runner`, and multi-source web research to `web-researcher`. Keep design, debugging and reviews in the main session or `fresh-eyes-reviewer`.
- Subagents do not see this conversation: brief them fully (goal, target, constraints, what "done" means, what to return).
- Treat subagent findings as leads, not facts. Verify key claims (path:line, repro results) yourself before acting on or reporting them.
- Bug root causes still come from an E2E reproduction, never from a subagent's code reading alone.

## Code reviews

- Always run a code review in a `fresh-eyes-reviewer` subagent, never inline in the session that wrote the code. It sees only its brief, not how the work was produced, which keeps the review independent.
- Brief it fully: the goal of the change, the target (branch, base and range, or paths) and the constraints that matter.
- Treat its findings as leads: confirm each one, fix the confirmed ones, and report which ones were dropped and why.
- If the host has no subagents, run `/eng-review` in a new session instead.

## Enforced rules

| Rule | Enforced by |
| -- | -- |
| No agent attribution in commits or PRs | Claude Code: `attribution` turned off in `.claude/settings.json`, plus the `PreToolUse` hook `.claude/hooks/no-agent-attribution.mjs` (tests: `tests/no-agent-attribution.test.mjs`). Other hosts: judgment |
