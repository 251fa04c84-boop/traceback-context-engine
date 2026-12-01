#!/usr/bin/env node
/**
 * TraceBack Termux runner — GitHub issue #52 is the task mailbox.
 * This is deliberately NOT a remote shell: only fixed actions are accepted.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const OWNER = "251fa04c84-boop";
const REPO = "251fa04c84-boop/traceback-context-engine";
const ISSUE = 52;
const PREFIX = "/traceback-task ";
const POLL_MS = 15000;
const MAX_LOG = 12000;
const ROOT = resolve(process.argv[2] || process.cwd());
const STATE_DIR = join(homedir(), ".cache", "traceback-context-engine-agent");
const STATE_FILE = join(STATE_DIR, "state.json");

function call(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd || ROOT,
    encoding: "utf8",
    timeout: options.timeout || 15 * 60 * 1000,
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, CI: "1", GIT_TERMINAL_PROMPT: "0" },
  });
  const output = [result.stdout || "", result.stderr || ""].filter(Boolean).join("\n").trim();
  if (result.error) throw new Error(result.error.message);
  return { code: result.status ?? 1, output: output.slice(-MAX_LOG) };
}

function must(command, args, options) {
  const result = call(command, args, options);
  if (result.code !== 0) throw new Error(`${command} ${args.join(" ")} failed (exit ${result.code})\n${result.output}`);
  return result.output;
}

function readState() {
  try { return JSON.parse(readFileSync(STATE_FILE, "utf8")); }
  catch { return { lastSeenId: 0 }; }
}
function saveState(state) {
  mkdirSync(STATE_DIR, { recursive: true, mode: 0o700 });
  writeFileSync(STATE_FILE, JSON.stringify(state), { mode: 0o600 });
}
function gh(args) { return call("gh", args, { timeout: 30000 }); }
function ghMust(args) {
  const r = gh(args);
  if (r.code !== 0) throw new Error(`gh ${args.join(" ")} failed: ${r.output}`);
  return r.output;
}
function post(body) {
  ghMust(["api", `repos/${REPO}/issues/${ISSUE}/comments`, "--method", "POST", "-f", `body=${body}`]);
}
function fetchComments() {
  const raw = ghMust(["api", "--paginate", "--slurp", `repos/${REPO}/issues/${ISSUE}/comments?per_page=100`]);
  const parsed = JSON.parse(raw);
  return (Array.isArray(parsed) ? parsed.flat() : parsed).sort((a, b) => a.id - b.id);
}
function gitClean() {
  return must("git", ["status", "--porcelain"]).length === 0;
}
function validateBranch(branch) {
  if (typeof branch !== "string" || branch.length > 120 ||
      !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(branch) ||
      branch.includes("..") || branch.includes("//") ||
      branch.endsWith("/") || branch.includes("@{")) {
    throw new Error("Invalid branch name.");
  }
  must("git", ["check-ref-format", "--branch", branch]);
}
function runAction(task) {
  switch (task.action) {
    case "status": {
      const branch = must("git", ["branch", "--show-current"]);
      const status = call("git", ["status", "--short"]);
      const versions = `node: ${must("node", ["--version"])}\nnpm: ${must("npm", ["--version"])}`;
      return { code: 0, output: `checkout: ${ROOT}\nbranch: ${branch || "(detached)"}\nworking tree:\n${status.output || "(clean)"}\n${versions}` };
    }
    case "npm-ci":
      return call("npm", ["ci"]);
    case "test":
      return call("npm", ["test"]);
    case "lint": {
      const a = call("npm", ["run", "lint:syntax"]);
      if (a.code !== 0) return a;
      const b = call("npm", ["run", "lint:frontend"]);
      return { code: b.code, output: `[lint:syntax]\n${a.output}\n[lint:frontend]\n${b.output}` };
    }
    case "validate": {
      const t = call("npm", ["test"]);
      if (t.code !== 0) return { code: t.code, output: `[npm test]\n${t.output}` };
      const l = runAction({ action: "lint" });
      return { code: l.code, output: `[npm test]\n${t.output}\n[lint]\n${l.output}` };
    }
    case "checkout": {
      validateBranch(task.branch);
      if (!gitClean()) throw new Error("Refusing checkout: working tree is dirty. Commit, stash, or clean it first.");
      must("git", ["fetch", "--no-tags", "origin", `refs/heads/${task.branch}:refs/remotes/origin/${task.branch}`]);
      const exists = call("git", ["show-ref", "--verify", "--quiet", `refs/heads/${task.branch}`]).code === 0;
      if (exists) must("git", ["switch", task.branch]);
      else must("git", ["switch", "--track", "-c", task.branch, `origin/${task.branch}`]);
      return { code: 0, output: `Checked out ${task.branch}.\n${must("git", ["rev-parse", "HEAD"])}` };
    }
    default:
      throw new Error("Unsupported action. Allowed: status, npm-ci, test, lint, validate, checkout.");
  }
}

async function sleep(ms) { await new Promise(resolveSleep => setTimeout(resolveSleep, ms)); }

async function main() {
  if (!existsSync(join(ROOT, ".git"))) throw new Error(`Not a Git checkout: ${ROOT}`);
  const origin = must("git", ["remote", "get-url", "origin"]);
  if (!/(?:github\\.com[/:])251fa04c84-boop\\/traceback-context-engine(?:\\.git)?$/.test(origin.trim())) {
    throw new Error("The checkout origin is not the configured TraceBack repository.");
  }
  const login = ghMust(["api", "user", "--jq", ".login"]).trim();
  if (login !== OWNER) throw new Error(`gh is authenticated as ${login}, expected ${OWNER}. No tasks will run.`);

  const state = readState();
  if (!state.initialized) {
    const comments = fetchComments();
    state.lastSeenId = comments.at(-1)?.id || 0;
    state.initialized = true;
    saveState(state);
    post("**Termux runner connected.** Initial cursor established; historical comments will not execute. Allowed actions: `status`, `npm-ci`, `test`, `lint`, `validate`, `checkout`. No arbitrary shell is supported.");
    console.log("Termux runner connected. Polling GitHub issue #52 every 15 seconds. Press Ctrl+C to stop.");
  } else {
    console.log("Termux runner resumed. Polling GitHub issue #52 every 15 seconds. Press Ctrl+C to stop.");
  }

  while (true) {
    try {
      const comments = fetchComments();
      for (const comment of comments) {
        if (comment.id <= state.lastSeenId) continue;
        state.lastSeenId = comment.id;
        saveState(state); // at-most-once: a crash cannot silently repeat a task
        if (comment.user?.login !== OWNER || typeof comment.body !== "string" || !comment.body.startsWith(PREFIX)) continue;

        const taskText = comment.body.slice(PREFIX.length).trim();
        let task;
        try { task = JSON.parse(taskText); }
        catch { post(`Task comment #${comment.id} rejected: invalid JSON.`); continue; }
        if (!task || typeof task !== "object" || Array.isArray(task) ||
            !/^[a-zA-Z0-9_-]{1,40}$/.test(task.id || "") ||
            !["status", "npm-ci", "test", "lint", "validate", "checkout"].includes(task.action) ||
            (task.action === "checkout" && Object.keys(task).some(k => !["id", "action", "branch"].includes(k))) ||
            (task.action !== "checkout" && Object.keys(task).some(k => !["id", "action"].includes(k)))) {
          post(`Task comment #${comment.id} rejected: schema or action not allowed.`);
          continue;
        }

        console.log(`Running task ${task.id}: ${task.action}`);
        const started = new Date().toISOString();
        try {
          const result = runAction(task);
          post(`**Termux task ${task.id} — ${result.code === 0 ? "PASS" : "FAIL"}**\n\n- Action: \`${task.action}\`\n- Started: ${started}\n- Finished: ${new Date().toISOString()}\n- Exit code: ${result.code}\n\n\`\`\`text\n${(result.output || "(no output)").slice(-MAX_LOG)}\n\`\`\``);
          console.log(`Task ${task.id} finished with exit ${result.code}`);
        } catch (error) {
          const message = String(error?.stack || error).slice(-MAX_LOG);
          post(`**Termux task ${task.id} — ERROR**\n\nAction: \`${task.action}\`\n\`\`\`text\n${message}\n\`\`\``);
          console.error(message);
        }
      }
    } catch (error) {
      console.error(`Polling error: ${String(error?.message || error)}`);
    }
    await sleep(POLL_MS);
  }
}

main().catch(error => {
  console.error(error?.stack || error);
  process.exitCode = 1;
});
