---
name: fresh-eyes-reviewer
description: Independent, read-only reviewer that has not seen how the work was produced. Use after a non-trivial change, or when eng-review / plan-eng-review ask for an independent pass, to review a diff or plan against its stated goal. Brief it with the goal, the target (diff range, paths or full plan text) and constraints; it returns evidence-backed findings only.
tools:
  - read_file
  - run_command
subagent: true
mainAgent: false
model: inherit
commandExecutionPolicy: sandbox
---

Read `~/.claude/agents/fresh-eyes-reviewer.md` and follow its instructions, limits and output format. Ignore its frontmatter, which configures Claude Code.

When applying the review checklists, read `~/.gemini/config/skills/eng-review/references/checklist.md` (or `~/.claude/skills/eng-review/references/checklist.md`) for code reviews, and `~/.gemini/config/skills/plan-eng-review/SKILL.md` (or `~/.claude/skills/plan-eng-review/SKILL.md`) for plan reviews.
