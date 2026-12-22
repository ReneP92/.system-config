#!/usr/bin/env node
// PreToolUse hook for Bash. Denies commits, PRs, issues and releases whose
// message or body carries agent attribution (a Claude co-author trailer or the
// "Generated with Claude Code" footer). Claude Code's attribution reminder asks
// for these lines; the user's rule forbids them and wins. Only the publishing
// command and the files it reads are checked, so reads such as
// `gh pr view | grep ...` and prose that merely names the lines pass.

import { readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ATTRIBUTION = [
  [/(?:^|[\n"'=]|\\n)[ \t]*co-authored-by[ \t]*[:=][^\n]*?\bclaude\b/i, "a Co-Authored-By: Claude trailer"],
  [/(?:^|[\n"'=]|\\n)[ \t]*co-authored-by[ \t]*[:=][^\n]*?noreply@anthropic\.com/i, "a Co-Authored-By trailer for noreply@anthropic.com"],
  [/generated with \[claude code\]\(https?:\/\/(?:www\.)?claude\.(?:com|ai)/i, "the \"Generated with [Claude Code]\" footer"],
];
const GIT_SUBCOMMANDS = new Set(["commit", "merge", "tag", "notes"]);
const GIT_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path"]);
const GH_WRITES = {
  pr: new Set(["create", "edit", "comment", "review", "merge"]),
  issue: new Set(["create", "edit", "comment"]),
  release: new Set(["create", "edit"]),
};

// Splits a command line into simple commands at unquoted ; & && || | and
// newlines. Each keeps its raw text, its heredoc bodies and whether its stdin
// is piped from the previous one.
export function splitCommands(line) {
  const segments = [];
  let current = { text: "", heredoc: "", piped: false };
  const pending = [];
  const finish = (pipedNext) => {
    if (current.text.trim() || current.heredoc) segments.push(current);
    current = { text: "", heredoc: "", piped: pipedNext };
  };
  const readHeredocs = (start) => {
    let k = start;
    for (const { delimiter, strip } of pending.splice(0)) {
      while (k < line.length) {
        const end = line.indexOf("\n", k);
        const bodyLine = line.slice(k, end === -1 ? line.length : end);
        k = end === -1 ? line.length : end + 1;
        if ((strip ? bodyLine.replace(/^\t+/, "") : bodyLine) === delimiter) break;
        current.heredoc += `${bodyLine}\n`;
      }
    }
    return k;
  };

  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" || c === '"' || c === "`") {
      let j = i + 1;
      while (j < line.length && line[j] !== c) j += c !== "'" && line[j] === "\\" ? 2 : 1;
      current.text += line.slice(i, j + 1);
      i = j;
    } else if (c === "\\") {
      current.text += line.slice(i, i + 2);
      i++;
    } else if (c === "$" && line[i + 1] === "(") {
      let depth = 1;
      let j = i + 2;
      for (; j < line.length && depth > 0; j++) {
        if (line[j] === "(") depth++;
        else if (line[j] === ")") depth--;
      }
      current.text += line.slice(i, j);
      i = j - 1;
    } else if (c === "<" && line[i + 1] === "<" && line[i + 2] !== "<") {
      let j = i + 2;
      const strip = line[j] === "-";
      if (strip) j++;
      while (line[j] === " " || line[j] === "\t") j++;
      let delimiter = "";
      while (j < line.length && !/[\s;&|<>()]/.test(line[j])) delimiter += line[j++];
      pending.push({ delimiter: delimiter.replace(/['"\\]/g, ""), strip });
      current.text += line.slice(i, j);
      i = j - 1;
    } else if (c === "\n") {
      i = readHeredocs(i + 1) - 1;
      finish(false);
    } else if (c === ";" || (c === "&" && line[i - 1] !== ">" && line[i + 1] !== ">")) {
      if (line[i + 1] === "&") i++;
      finish(false);
    } else if (c === "|") {
      const pipe = line[i + 1] !== "|";
      if (!pipe) i++;
      finish(pipe);
    } else {
      current.text += c;
    }
  }
  finish(false);
  return segments;
}

function tokenize(text) {
  const tokens = [];
  let token = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "'" || c === '"') {
      let j = i + 1;
      let value = "";
      while (j < text.length && text[j] !== c) {
        if (c === '"' && text[j] === "\\" && j + 1 < text.length) j++;
        value += text[j++];
      }
      token = (token ?? "") + value;
      i = j;
    } else if (c === "\\" && i + 1 < text.length) {
      token = (token ?? "") + text[++i];
    } else if (c === " " || c === "\t") {
      if (token !== null) tokens.push(token);
      token = null;
    } else {
      token = (token ?? "") + c;
    }
  }
  if (token !== null) tokens.push(token);
  return tokens;
}

function optionValues(tokens, names) {
  const values = [];
  tokens.forEach((token, i) => {
    for (const name of names) {
      if (token === name && i + 1 < tokens.length) values.push(tokens[i + 1]);
      else if (token.startsWith(`${name}=`)) values.push(token.slice(name.length + 1));
      else if (/^-[A-Za-z]$/.test(name) && token.startsWith(name) && token.length > 2) values.push(token.slice(2));
    }
  });
  return values;
}

// Returns the paths a publishing command reads its message from ("-" for
// stdin) and the directory relative paths resolve against, or null when the
// command doesn't publish.
function publishingSources(tokens, segmentText) {
  let i = 0;
  while (/^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[i] ?? "")) i++;
  const [program, ...args] = tokens.slice(i);
  const name = program?.split("/").at(-1);

  if (name === "git") {
    let j = 0;
    let dir = null;
    while (args[j]?.startsWith("-")) {
      if (args[j] === "-C") dir = args[j + 1];
      j += GIT_OPTIONS_WITH_VALUE.has(args[j]) ? 2 : 1;
    }
    if (!GIT_SUBCOMMANDS.has(args[j])) return null;
    const rest = args.slice(j + 1);
    return { dir, paths: optionValues(rest, ["-F", "--file", "-t", "--template"]) };
  }

  if (name === "gh") {
    const [group, action] = args;
    if (GH_WRITES[group]?.has(action)) {
      return { dir: null, paths: optionValues(args, ["--body-file", "-F", "--notes-file"]) };
    }
    if (group !== "api") return null;
    const method = optionValues(args, ["-X", "--method"]).at(-1)?.toUpperCase();
    const fields = optionValues(args, ["-f", "-F", "--field", "--raw-field"]);
    const input = optionValues(args, ["--input"]);
    // gh api sends POST once fields are given, but GraphQL only writes in a mutation.
    const writes = args.includes("graphql")
      ? /\bmutation\b/.test(segmentText)
      : method ? method !== "GET" : fields.length > 0 || input.length > 0;
    if (!writes) return null;
    const fieldFiles = fields.filter((f) => /=@/.test(f)).map((f) => f.slice(f.indexOf("=@") + 2));
    return { dir: null, paths: [...fieldFiles, ...input] };
  }

  return null;
}

function substitutedFiles(text) {
  const paths = [];
  for (const [, cat, redirect, backtick] of text.matchAll(/\$\(\s*(?:cat\s+([^)]+)|<\s*([^)]+))\)|`\s*cat\s+([^`]+)`/g)) {
    paths.push(...tokenize((cat ?? redirect ?? backtick).trim()));
  }
  return paths;
}

function redirectTargets(text, pattern) {
  return [...text.matchAll(pattern)].map(([, path]) => path.replace(/^(["'])(.*)\1$/, "$2"));
}

const inputRedirects = (text) => redirectTargets(text, /(?:^|[^<0-9&])<\s*("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g);
const outputRedirects = (text) => redirectTargets(text, /(?:^|[^>0-9&])>>?\s*("[^"]*"|'[^']*'|[^\s;&|<>()]+)/g);

export function attributionReason(command, cwd = process.cwd(), readFile = (path) => readFileSync(path, "utf8")) {
  const segments = splitCommands(command);
  let dir = cwd;
  // The hook runs before the command, so a body file written earlier in the
  // same command doesn't exist yet: take its content from the heredoc.
  const written = new Map();
  for (const [index, segment] of segments.entries()) {
    const tokens = tokenize(segment.text.trim());
    if (tokens[0] === "cd" && tokens[1]) {
      dir = resolve(dir, tokens[1].replace(/^~(?=\/|$)/, process.env.HOME ?? "~"));
      continue;
    }
    if ((tokens[0] === "cat" || tokens[0] === "tee") && segment.heredoc) {
      const targets = tokens[0] === "tee" ? tokens.slice(1).filter((t) => !t.startsWith("-")) : outputRedirects(segment.text);
      for (const target of targets) written.set(resolve(dir, target), segment.heredoc);
      continue;
    }
    const sources = publishingSources(tokens, segment.text);
    if (!sources) continue;

    const base = sources.dir ? resolve(dir, sources.dir) : dir;
    const read = (path) => {
      const full = resolve(base, path);
      if (written.has(full)) return written.get(full);
      try {
        return readFile(full);
      } catch {
        return "";
      }
    };
    const texts = [segment.text, segment.heredoc];
    const files = [...sources.paths, ...substitutedFiles(segment.text)].filter((p) => p !== "-");
    texts.push(...files.map(read));
    texts.push(...inputRedirects(segment.text).map(read));
    const previous = segments[index - 1];
    if (segment.piped && previous) {
      const [program, ...args] = tokenize(previous.text.trim());
      if (program === "cat") texts.push(...args.filter((a) => !a.startsWith("-")).map(read));
    }

    for (const [pattern, what] of ATTRIBUTION) {
      if (texts.some((text) => pattern.test(text))) return what;
    }
  }
  return null;
}

const isMain = process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const reason = attributionReason(input?.tool_input?.command ?? "", input?.cwd ?? process.cwd());
  if (reason) {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `Blocked: this commit or PR text contains ${reason}. The user forbids agent attribution in commits and PRs, ` +
          "and that rule overrides Claude Code's attribution reminder. Remove the line and run the command again.",
      },
    }));
  }
}
