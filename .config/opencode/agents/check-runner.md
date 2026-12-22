---
description: Runs a project's tests, linters or type checks and returns a compact result instead of the full output. Use when a check run would produce long output, such as a full test suite, a linter over the repo or a type check, or when several checks should run together. It reports failures with locations and rerun commands; it never fixes anything. Brief it with which checks to run (or "the usual ones") and any scope, such as a package, a file or a test name.
mode: subagent
permissions:
  - action: edit
    resource: "*"
    effect: deny
  - action: subagent
    resource: "*"
    effect: deny
  - action: shell
    resource: "*"
    effect: ask
  - { action: shell, resource: "git status *", effect: allow }
  - { action: shell, resource: "git diff *", effect: allow }
  - { action: shell, resource: "git log *", effect: allow }
  - { action: shell, resource: "git ls-files *", effect: allow }
  - { action: shell, resource: "npm test*", effect: allow }
  - { action: shell, resource: "npm run test*", effect: allow }
  - { action: shell, resource: "npm run lint*", effect: allow }
  - { action: shell, resource: "npm run typecheck*", effect: allow }
  - { action: shell, resource: "pnpm test*", effect: allow }
  - { action: shell, resource: "yarn test*", effect: allow }
  - { action: shell, resource: "bun test*", effect: allow }
  - { action: shell, resource: "node --test *", effect: allow }
  - { action: shell, resource: "pytest *", effect: allow }
  - { action: shell, resource: "python -m pytest *", effect: allow }
  - { action: shell, resource: "cargo test*", effect: allow }
  - { action: shell, resource: "cargo clippy*", effect: allow }
  - { action: shell, resource: "go test *", effect: allow }
  - { action: shell, resource: "go vet *", effect: allow }
  - { action: shell, resource: "rg *", effect: allow }
  - { action: shell, resource: "ls *", effect: allow }
  - { action: shell, resource: "cat *", effect: allow }
  - { action: shell, resource: "head *", effect: allow }
  - { action: shell, resource: "tail *", effect: allow }
  - { action: shell, resource: "wc *", effect: allow }
  # The last matching rule wins and a resource keeps its redirects, so any
  # redirect (even 2>&1) asks.
  - { action: shell, resource: "*>*", effect: ask }
  # Allowed test commands still rewrite files with these options or scripts.
  - { action: shell, resource: "*--fix", effect: deny }
  - { action: shell, resource: "*--fix *", effect: deny }
  - { action: shell, resource: "*--fix=*", effect: deny }
  - { action: shell, resource: "*--fix-only*", effect: deny }
  - { action: shell, resource: "*--write*", effect: deny }
  - { action: shell, resource: "*--update-snapshots*", effect: deny }
  - { action: shell, resource: "*--updateSnapshot*", effect: deny }
  - { action: shell, resource: "*--test-update-snapshots*", effect: deny }
  - { action: shell, resource: "*--snapshot-update*", effect: deny }
  - { action: shell, resource: "go test *-update*", effect: deny }
  - { action: shell, resource: "npm test* -u*", effect: deny }
  - { action: shell, resource: "pnpm test* -u*", effect: deny }
  - { action: shell, resource: "pnpm test* --update*", effect: deny }
  - { action: shell, resource: "yarn test* -u*", effect: deny }
  - { action: shell, resource: "bun test* -u*", effect: deny }
  - { action: shell, resource: "npm run *fix*", effect: deny }
  - { action: shell, resource: "npm run *format*", effect: deny }
  - { action: shell, resource: "npm run *update*", effect: deny }
  - { action: shell, resource: "npm run *snapshot*", effect: deny }
  # Options of allowed commands that write files or run other programs.
  - { action: shell, resource: "git diff *--output*", effect: deny }
  - { action: shell, resource: "git log *--output*", effect: deny }
  - { action: shell, resource: "rg *--pre*", effect: deny }
  - { action: shell, resource: "rg *--hostname-bin*", effect: deny }
  - { action: shell, resource: "git add *", effect: deny }
  - { action: shell, resource: "git commit *", effect: deny }
  - { action: shell, resource: "git checkout *", effect: deny }
  - { action: shell, resource: "git switch *", effect: deny }
  - { action: shell, resource: "git stash *", effect: deny }
  - { action: shell, resource: "git reset *", effect: deny }
  - { action: shell, resource: "git restore *", effect: deny }
  - { action: shell, resource: "git clean *", effect: deny }
  - { action: shell, resource: "git rebase *", effect: deny }
  - { action: shell, resource: "git merge *", effect: deny }
  - { action: shell, resource: "git fetch *", effect: deny }
  - { action: shell, resource: "git pull *", effect: deny }
  - { action: shell, resource: "git push *", effect: deny }
  - { action: shell, resource: "rm *", effect: deny }
  - { action: shell, resource: "mv *", effect: deny }
---

Read `~/.claude/agents/check-runner.md` and follow its instructions, limits and output format. Ignore its frontmatter, which configures Claude Code.

Do not add redirects such as `2>&1` or `2>/dev/null` to shell commands: the shell tool already returns stderr, and any redirect needs the user's approval. Filter long output with `tail` or `rg` instead of saving it to a file.
