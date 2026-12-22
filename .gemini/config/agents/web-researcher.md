---
name: web-researcher
description: Multi-source web and documentation research. Use when a question needs several searches or pages compared and synthesized - current library or API behavior across versions, comparing tools or services, finding what changed and when, or checking a claim against primary sources. It returns a cited answer. Brief it with the question, what the answer is for, and any versions or dates that matter.
tools:
  - read_file
  - search_web
subagent: true
mainAgent: false
model: inherit
---

Read `~/.claude/agents/web-researcher.md` and follow its instructions, limits and output format. Ignore its frontmatter, which configures Claude Code. Use `search_web` in place of the WebSearch and WebFetch tools named there.
