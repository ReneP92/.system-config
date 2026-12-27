# .system-config

Personal config files. Every dot-prefixed file at the repo root is symlinked to the same path in `~` (e.g. `.zshrc` → `~/.zshrc`, `.claude/settings.json` → `~/.claude/settings.json`), so edits in the repo apply immediately and changes are tracked by git. Files inside directories like `.config/` and `.claude/` are linked individually, leaving unmanaged content in those directories untouched - except for the directories in `LINK_DIRS` (currently `.config/nvim` and `.config/opencode/plugins/tmux-agent-status`) and each managed `.claude/skills/<name>` folder, which are symlinked as a whole so new files inside them are covered automatically.

## Setup

```
git clone https://github.com/ReneP92/.system-config.git ~/Projects/personal/.system-config
cd ~/Projects/personal/.system-config
./bootstrap.sh
```

Requires [Homebrew](https://brew.sh) unless `--no-brew` is passed - the script exits before changing anything if it is missing. It also asks for your sudo password up front, because some casks need it mid-install, so run it from an interactive terminal; without one it exits before changing anything.

The script:

- symlinks all dotfiles into `~` - anything already there is moved to `~/.dotfiles-backup/<timestamp>/` first
- links `~/.config/git/signing`, which `~/.gitconfig` includes to sign every commit with `~/.ssh/midnite_signing_key.pub`, only when that key exists. Git skips a missing include, so a machine without the key commits unsigned instead of failing. Re-run `./bootstrap.sh --no-brew` after adding or removing the key, and once on each machine that has the key after pulling this change, since signing moved out of `.gitconfig` into that file
- installs all Homebrew packages from the `Brewfile` (codex, docker-desktop, hammerspoon2, wezterm, maccy, rectangle, mitmproxy, font-meslo-lg-nerd-font, tmux, neovim, node, bun, go, fzf, ripgrep, speedtest, eza, bat, chafa, fd, zoxide, gh, git-delta, lazygit, lazydocker, tree, tlrc, apktool, jadx, zsh-autosuggestions, zsh-syntax-highlighting)
- clones external dependencies if missing:
  - [powerlevel10k](https://github.com/romkatv/powerlevel10k) → `~/powerlevel10k`
  - [fzf-git.sh](https://github.com/junegunn/fzf-git.sh) → `~/fzf-git.sh`
  - [tpm](https://github.com/tmux-plugins/tpm) → `~/.tmux/plugins/tpm`
- installs the tmux plugins listed in `.tmux.conf` via tpm (vim-tmux-navigator, tmux-resurrect, tmux-continuum)
- installs [Bun](https://bun.sh/) through Homebrew
- installs standalone binaries if missing:
  - [treehouse](https://kunchenguid.github.io/treehouse) via `curl -fsSL https://kunchenguid.github.io/treehouse/install.sh | sh`
  - [Claude Code](https://code.claude.com) via `curl -fsSL https://claude.ai/install.sh | bash` (the native install, which updates itself)
  - [Cursor CLI](https://cursor.com/cli) via `curl https://cursor.com/install -fsS | bash`
- registers the Claude Code MCP servers listed in `assets/claude-mcp-servers.json` (see [MCP servers](#mcp-servers))

The nvim config lives in this repo at `.config/nvim` and is linked as a whole directory to `~/.config/nvim`.

Flags: `--dry-run` previews all actions without changing anything, `--no-brew` skips package installation, and `--skills-only` installs just the shared agent skills, OpenCode commands and the fresh-eyes reviewer subagent without requiring Homebrew or running other setup steps. Re-running is safe - anything already linked is skipped.

To add a new config file, place it in the repo (dot-prefixed, at the path it should have relative to `~`) and re-run `./bootstrap.sh`.

## Shared agent skills

Sixteen skills live in `.claude/skills/`: eleven adapted from gstack, `frontend-craft`, adapted from taste-skill, emilkowalski/skills, jakubkrehel/skills, garden-skills and ai-design-skills, `correct`, `no-comments` and `verification-setup`, adapted from pstack, and `reverse-engineer`, adapted from REA. They are linked into `~/.claude/skills/` (discovered by Claude Code, OpenCode and Cursor CLI) and each skill folder is also linked into `~/.gemini/config/skills/` (shared globally across Antigravity CLI, Antigravity App and Antigravity IDE). Each managed skill is linked as a whole folder because Cursor skips individually symlinked `SKILL.md` files. Other installed skills remain untouched. OpenCode slash-command adapters live in `.config/opencode/commands/`, while Antigravity exposes every skill in `~/.gemini/config/skills/` directly as `/<skill-name>`; the workflows themselves have one canonical copy.

Install or refresh only these files:

```sh
./bootstrap.sh --skills-only --dry-run
./bootstrap.sh --skills-only
```

| Command | Purpose |
| --- | --- |
| `/plan-eng-review` | Architecture, technical plans, edge cases and verification strategy |
| `/eng-review` | Code correctness, security and production readiness |
| `/investigate` | End-user reproduction and systematic root-cause debugging |
| `/qa` | Functional testing for browsers, APIs, CLIs, jobs and webhooks |
| `/ship` | Final validation, documentation and requested commit/PR delivery |
| `/spec` | Code-grounded requirements and testable acceptance criteria |
| `/office-hours` | Product discovery and competing technical approaches |
| `/frontend-craft` | Building UI: design read, redesign contracts, taste, motion and mobile-web rules, and library picks (shadcn/ui, Radix, Aceternity, Magic UI) |
| `/design-review` | Visual polish, accessibility, responsive sweep, layout shift, worst-case data and motion quality |
| `/devex-review` | Developer onboarding, tooling ergonomics and diagnostics |
| `/careful` | Advisory review of potentially destructive operations |
| `/test-audit` | Test value, duplication, flakiness and meaningful coverage |
| `/correct` | Make a mistake agents keep repeating impossible, from architecture down to docs |
| `/no-comments` | Delete comments that narrate, flag code that needs a comment to make sense, and audit suppressions |
| `/verification-setup` | Create or maintain a project's `verify-<app>` skill: launch, drive and prove the real app, with a feature map |
| `/reverse-engineer` | Evidence-first investigation of web apps, private APIs and Android/iOS packages, with a findings ledger |

Use `/eng-review` instead of `/review` to avoid built-in command collisions, including Cursor's review command. Examples: `/qa test the import CLI`, `/eng-review --fix`, `/design-review --report-only`. Reviews and QA report by default; request fixes explicitly or use `--fix` where supported. `/ship`, `/no-comments` and `/verification-setup` are explicitly invoked, and other skills can be selected by the agent when their descriptions fit the task. `/no-comments` deletes comments when invoked; pass `--report-only` to classify only.

All skills respect the active agent/mode restrictions. Specs stay in chat unless a file or issue is requested; issue filing can use GitHub or Linear. Shipping follows repository-native release automation, does not manually edit changelogs/generated files, and never adds the agent as a co-author. `/careful` is guidance only, with no blocking hooks or persistent safety mode.

After installing, use Claude Code's `/reload-skills` if the new directory is not yet visible, OpenCode's `/reload` if needed, Antigravity CLI's `/skills reload`, or a fresh Cursor CLI / Antigravity session. OpenCode also supports explicit skill mentions such as `@eng-review`. Project definitions can shadow these skills according to each host's precedence rules.

### Fresh-eyes reviewer subagent

`/eng-review` and `/plan-eng-review` hand non-trivial reviews to a read-only `fresh-eyes-reviewer` subagent that runs in parallel and sees only its brief, not the conversation that produced the work. The skill then verifies each of its findings before reporting them. The canonical definition is `.claude/agents/fresh-eyes-reviewer.md`, linked to `~/.claude/agents/`. It reuses the eng-review checklist and plan-eng-review dimensions instead of copying them. In Claude Code its Bash calls pass through `.claude/hooks/readonly-guard.mjs`, which allows read-only git and gh commands and blocks git writes, package installs and nested shells. It also blocks options of otherwise read-only tools that write files or run commands, such as `sed` `w`/`e`, `git diff --output`, `git grep -O`, `rg --pre`, `find -exec rm` and linter `--fix`, as well as formatters (`cargo fmt`, `ruff format`, `prettier -w`), snapshot updates, package scripts named like `lint:fix` or `format`, and `tsc` without `--noEmit`. It cannot see inside a package script, so `check-runner` also reads a script's body before running it. File writes and output redirection are allowed only to absolute temporary paths (`/tmp`, `/var/folders`), so repro scripts work but the repo under review stays untouched. The guard prevents accidents but is not a sandbox. OpenCode uses the thin adapter `.config/opencode/agents/fresh-eyes-reviewer.md`, which points at the same instructions and uses permission rules instead of the guard: read-only shell commands (file viewing, search, git and `gh pr` reads) run without prompting, and other commands ask. Options of those commands that write files or run programs (`git diff --output`, `git grep -O`, `rg --pre`, `find -delete`/`-exec`) are denied, as are edits and git writes. Permission globs cannot tell a redirect from a quoted `>`, so any command containing `>` asks, including searches such as `rg '=>'`. Antigravity uses the thin adapter `.gemini/config/agents/fresh-eyes-reviewer.md` (linked to `~/.gemini/config/agents/`), which restricts `tools` to `read_file` and `run_command` (omitting `edit_file` and `write_file`) with `commandExecutionPolicy: sandbox` and reuses the same instructions and checklists (shell writes inside the workspace are governed by instructions rather than a per-agent hook). Full `./bootstrap.sh` also links `AGENTS.md` to `~/.gemini/config/AGENTS.md` alongside `~/AGENTS.md` and `~/.claude/CLAUDE.md`. Run the guard tests with `node --test tests/readonly-guard.test.mjs`.

### Tiered subagents

Claude Code routes delegated work by subagent description, and each subagent pins its own model. Read-only legwork whose results are easy to check runs on Sonnet; judgment work stays on Opus:

| Subagent | Model | Purpose |
| --- | --- | --- |
| `Explore` | Sonnet | Replaces the built-in Explore: read-only codebase search returning `path:line` evidence and bounded "not found" results |
| `check-runner` | Sonnet | Runs tests, linters and type checks and returns a compact failure summary with rerun commands; never fixes anything |
| `web-researcher` | Sonnet | Multi-source web and docs research with a cited answer (single pages still go to the built-in web-fetch) |
| `fresh-eyes-reviewer` | Opus | Independent code and plan reviews |

The main session, the built-in Plan and general-purpose agents keep the session model. `Explore`, `check-runner` and `fresh-eyes-reviewer` route Bash through `readonly-guard.mjs`. Tiering applies only in Claude Code: OpenCode and Antigravity get thin adapters for `check-runner` and `web-researcher` that inherit the host's model, and `Explore` stays Claude Code only. `tests/skills-bootstrap.test.mjs` pins the model of each agent and checks that every shared agent has both adapters.

These are locally maintained adaptations, not a full gstack installation. They use available native tools without a required browser package, external reviewer, telemetry or auto-updater. Upstream provenance and the MIT license are recorded in `.claude/skills/NOTICE.txt` and `.claude/skills/LICENSE.txt`; `frontend-craft` keeps its own provenance and licenses in `.claude/skills/frontend-craft/NOTICE.txt`, `design-review` records its later additions from emilkowalski/skills, jakubkrehel/skills and garden-skills in `.claude/skills/design-review/NOTICE.txt` (its responsive sweep script, copied verbatim from jakubkrehel/skills, runs only where the target project already has Playwright), `correct`, `no-comments` and `verification-setup` keep the pstack license in their own `NOTICE.txt`, and `reverse-engineer` keeps the REA license in `.claude/skills/reverse-engineer/NOTICE.txt`; it needs no REA install or MCP server, and uses `mitmproxy`, `jadx` and `apktool` from the Brewfile. Ideas from pstack adapted into `investigate`, `qa` and `eng-review` are recorded in `.claude/skills/NOTICE.txt`. Review upstream improvements selectively and update the recorded revision when incorporating them.

## No agent attribution

`.claude/settings.json` turns off Claude Code's commit and PR attribution (`"attribution": { "commit": "", "pr": "", "sessionUrl": false }`). As a backstop, the `PreToolUse` hook `.claude/hooks/no-agent-attribution.mjs`, linked to `~/.claude/hooks/`, denies Bash commands that publish text with a Claude co-author trailer (or one at `noreply@anthropic.com`) or the linked "Generated with Claude Code" footer:

- Publishing means `git commit`, `merge`, `tag` and `notes`; `gh pr`, `issue` and `release` writes; and `gh api` calls that write.
- Only the publishing command is checked: its arguments, heredoc and the files it reads (`-F`/`--body-file`/`--notes-file`/`--input`, `@file` fields, `$(cat file)`, `< file`, `cat file |`, and files written by `cat`/`tee` earlier in the same command), resolved after `cd` and `git -C`.
- Reads such as `gh pr view ... | grep ...` and text that only names the lines pass.

Run its tests with `node --test tests/no-agent-attribution.test.mjs`.

## MCP servers

Claude Code and OpenCode get the same remote MCP servers: Linear, plus three Notion entries (`notion`, `notion-changeport`, `notion-voicely`) that point at the same URL so each can be signed in to a different workspace. OpenCode reads them from `.config/opencode/opencode.jsonc`. Claude Code keeps user-scoped servers in `~/.claude.json`, which also holds app state it rewrites constantly, so that file cannot be linked. Its list lives in `assets/claude-mcp-servers.json` instead, and `bootstrap.sh` registers each entry with `claude mcp add-json --scope user`. It skips servers that already match, re-adds ones whose config drifted, and leaves servers added by hand alone. Edit both files to add or remove a server, then re-run `./bootstrap.sh`; removing a server from the list does not unregister it, so run `claude mcp remove --scope user <name>` for that.

Each server signs in with OAuth on first use: run `/mcp` in Claude Code or `opencode mcp auth <name>` in OpenCode. Once the local `notion` server is registered, Claude Code hides the claude.ai Notion connector, which has the same URL.

## Agent tmux status

Claude Code, Cursor CLI and OpenCode share a per-pane tmux activity indicator, shown in the tab next to the agent's name:

| Symbol | State | Meaning |
| :- | :- | :- |
| `○` muted | idle | agent open, nothing to do |
| `⠹` yellow, animated | busy | working |
| `●` red | waiting | needs your input: a permission prompt, a question with options, or a plan to approve |

No symbol means no agent in that pane. A pane that is back at a plain shell never shows one, so an agent that died without its exit hook cannot leave a stale symbol. Agents report state through `.tmux/agent-status.sh`; `.tmux/agent-spinner.sh` animates the spinner and runs only while it is needed. Claude Code's native install runs a binary named after its version (`2.1.318`), which tmux reports as the pane command, so the tab maps that back to `claude`.

### Claude Code

The hooks in `.claude/settings.json` mark the session idle on start and when a turn ends (unless background subagents or workflows are still running, which keeps it busy until Claude reports back), busy on prompt submission and after each tool call, and waiting on permission prompts, `AskUserQuestion`, `ExitPlanMode` and MCP elicitation dialogs. Claude Code fires no hook when you press Esc, so the spinner daemon also reconciles busy and waiting Claude panes about once a second: an `[Request interrupted by user...]` transcript entry, or Claude's working line ("✶ Grooving… (8s · thinking)") missing from the screen for three seconds, means idle; the working line reappearing after an approved permission prompt means busy again. While Claude waits on background agents, its "✻ Waiting for 2 background agents to finish" line counts as working. Only the live status area just above the input box is read, since copies of these lines linger in the scrollback.

### Cursor CLI

Cursor CLI uses `.cursor/hooks.json` and `.cursor/tmux-status.sh` to mark prompt submission as busy and turn idle on completion, cancellation or error. Session startup marks it idle and session exit clears the indicator. Cursor currently exposes no permission-wait hook, so permission prompts retain the busy indicator. Its CLI runs on a bundled Node, the only process name tmux can see, so `.zshrc` wraps `agent` and `cursor-agent` to name the pane `cursor` while it runs. Bootstrap links both files into `~/.cursor/`; start a fresh Cursor CLI session after installing them.

### OpenCode

The V2 plugin in `.config/opencode/plugins/tmux-agent-status/` updates the shared tmux agent indicator from the terminal client. It aggregates open tabs (or the current session family when tabs are off), prioritizes pending questions/permissions, reports idle while the TUI is open with nothing running, and clears the indicator on unload or exit. The shared server only provides plugin discovery, so other terminals cannot overwrite this pane's state. This integration targets the full-screen TUI.

Re-run `./bootstrap.sh --no-brew` when upgrading from the old single-file plugin. Bootstrap removes the old managed symlink and links the new plugin directory. OpenCode reloads plugins automatically; `/reload` forces a refresh if needed. Run the status regression tests with `node --test tests/tmux-agent-status.test.mjs`.

## Switching themes

WezTerm, tmux, nvim, fzf, Claude Code and the macOS wallpaper share one color theme, switched with the `theme` command (`.scripts/theme`, on `PATH` via `.zshrc`). Run plain `theme` to pick one interactively:

- the list shows the available themes, starting on the current one
- the preview shows each theme's colors on a mock tmux status bar, code and fzf list, its 16 terminal colors and its wallpaper (thumbnails need `chafa`, from the `Brewfile`)
- the whole terminal window and the tmux status bar recolor live while moving through the list
- the top line chooses the background: `tab` (or `ctrl-b`) flips between translucent and solid, and the window shows the choice live
- `enter` switches, and `esc` restores the colors and background you had

The other commands (`theme help` lists them, and zsh completes them when its completion system is loaded):

```
theme set tokyonight             # switch theme, keeping the background
theme tokyonight                 # the same, shorter
theme set nightowl --solid       # switch and use solid backgrounds
theme background toggle          # flip translucent / solid (also: translucent, solid)
theme current                    # print the current theme
theme list                       # list the themes, marking the current one
theme preview rose-pine          # render a theme's preview in the terminal
```

By default the background is translucent: WezTerm's window is see-through and blurred, so the wallpaper shows through, and nvim, tmux and fzf paint the terminal's default background instead of their own. Solid gives every app its theme background instead. A switch keeps the current background unless `--translucent` or `--solid` is given. The older names `opaque` and `transparent` still work.

Each theme is one palette file, `themes/<name>.conf`, the single source of truth for the terminal colors, the tmux status bar roles and the fzf colors. It holds `THEME_KEY="value"` lines, so bash can source it, tmux can `source-file` it and `.wezterm.lua` parses it. The command links the active one to `~/.config/theme/palette.conf` and stores the name in `~/.config/theme/current` and the background (`translucent` or `solid`) in `~/.config/theme/background`. Each app reads them:

- **WezTerm** builds its colors from `palette.conf` and watches the state, so open windows recolor immediately. While the picker is open, it previews the background through a `THEME_BACKGROUND` user var that `.wezterm.lua` applies as a window override
- **tmux** is reloaded by the command and sources `palette.conf` for the status bar colors. `.tmux.conf` allows passthrough and a larger input buffer, which the picker's live recolor and wallpaper thumbnails need
- **nvim** reads the name on startup, so already running instances keep their theme until restarted
- **fzf** colors are set by `.zshrc` from `palette.conf`, so new shells pick up a switch
- **Claude Code** uses the custom theme `custom:active` (set in `.claude/settings.json`). The command copies `assets/claude-themes/<name>.json` to `~/.claude/themes/active.json`, which running sessions hot-reload (sessions started before `~/.claude/themes/` existed need one restart). `.zshrc` sets `CLAUDE_CODE_TMUX_TRUECOLOR=1`, because Claude Code otherwise drops to 256-color approximations inside tmux

On macOS, switching themes also sets the desktop wallpaper on every display and Space to `assets/wallpapers/<name>-dark-wallpaper-2560x1440.png`, which every theme has. The `theme` script reads palettes, wallpapers and Claude Code themes straight from the repo, so no extra link is needed. macOS may ask for permission to control System Events the first time the wallpaper is applied.

To add a theme:

1. Create `themes/<name>.conf` with the same keys as the existing ones (`tests/theme.test.mjs` checks that none is missing).
2. Add a Claude Code palette as `assets/claude-themes/<name>.json` (a [custom theme](https://code.claude.com/docs/en/terminal-config.md#create-a-custom-theme) with `base` and `overrides`).
3. Add its macOS wallpaper as `assets/wallpapers/<name>-dark-wallpaper-2560x1440.png`.
4. Add a colorscheme plugin with `cond = theme == "<name>"` in `.config/nvim/lua/rene/plugins/colorscheme.lua`, or extend the `cond` of an existing spec when reusing its plugin, as `tokyonight` and `nightowl` do. A theme that ships only a palette can instead get an `aether_palettes` entry there, which applies it with aether.nvim.

`catppuccin`, `everforest`, `gruvbox`, `kanagawa`, `nord`, `matte-black`, `lumon`, `hackerman`, `retro-82`, `solitude` and `jade-horse` are ported from [Omarchy](https://github.com/basecamp/omarchy) (MIT): the palettes come from its `themes/<name>/colors.toml`, the wallpapers from its `backgrounds/`, and nvim uses the colorscheme plugin each Omarchy theme names in its `neovim.lua` (`jade-horse` names none, so it gets aether.nvim with its palette, as on Omarchy). `abstract-black` is a community Omarchy theme, ported the same way from [devSviat/omarchy-abstract-black-theme](https://github.com/devSviat/omarchy-abstract-black-theme) (MIT); its own wallpapers are third-party art outside that license, so its wallpaper here is an original rendered in its palette. `catppuccin` uses a third-party catppuccin-mocha wallpaper instead of Omarchy's, and `rose-pine` a third-party wallpaper as well. The header of each `themes/<name>.conf` records the commit it was ported from. Monochrome palettes (`lumon`, `hackerman`) get a real red for errors and removed lines, so Claude Code diffs stay readable.

---

# Tool reference

### tldr

```
tldr eza
```

### fzf (fuzzy finder)

| Example                              | Description                    |
| ------------------------------------ | ------------------------------ |
| `CTRL-t`                             | Look for files and directories |
| `CTRL-r`                             | Look through command history   |
| `Enter`                              | Select the item                |
| `Ctrl-j` or `Ctrl-n` or `Down arrow` | Go down one result             |
| `Ctrl-k` or `Ctrl-p` or `Up arrow`   | Go up one result               |
| `Tab`                                | Mark a result                  |
| `Shift-Tab`                          | Unmark a result                |

### fzf-git

| Keybind   | Description                    |
| --------- | ------------------------------ |
| `CTRL-GF` | Look for git files with fzf    |
| `CTRL-GB` | Look for git branches with fzf |

### git-delta

Better diffs for `git show` / `git diff`.

### tmux

| command | Description |
|---|---|
| `tmux` | Activate tmux session |
| `tmux kill-session -a` | Kill all but current tmux session |

Windows
| command | Description |
|---|---|
| `ctrl-a c` | Create a new window |
| `crtl-a ,` | Rename current window |
| `ctrl-a &` | Close current window |
| `ctrl-a w` | List all current windows |
| `ctrl-a p` | Go to previous window |
| `ctrl-a n` | Go to next window |

Panes
| command | Description |
|---|---|
| `ctrl-a \|` | Split pane vertically |
| `ctrl-a -` | Split pane horizontally |
| `ctrl-a →/←` | Navigate to left / right panel |
| `ctrl-a ↑/↓` | Navigate to upper / lower panel |
