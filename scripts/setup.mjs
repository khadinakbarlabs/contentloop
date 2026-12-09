// One-command setup: `contentloop setup [--agent claude|codex|gemini|other] [--no-install] [--no-login] [--from <src>]`
// 1. Node 20+.  2. The Apify CLI (installed with Homebrew, or npm when its global folder is yours).
// 3. `apify login` (opens the browser; the user signs in, nothing is pasted anywhere).
// 4. The login checked with Apify.  5. A private profile from the templates (never overwrites).
// 6. A stable copy when run through npx, and the plugin for the chosen agent.
// Prints "setup: ready" only when research can run. Never prints secrets.
import { accessSync, constants, cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join, sep } from "node:path";
import { profileHome, apifyCliVersion, apifyLoginToken, verifyApifyToken, apifyBin, installCliCommand } from "./lib.mjs";
import { MIN_NODE } from "./doctor.mjs";

export const REPO = "khadinakbarlabs/contentloop";
const WIN = process.platform === "win32";
const MAC = process.platform === "darwin";

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: "utf8", shell: WIN, ...opts });
const has = (cmd) => run(WIN ? "where" : "which", [cmd]).status === 0;

// Installs the Apify CLI only with tools that need no admin password.
function installApifyCli(log) {
  if (MAC && has("brew")) {
    log("  installing the Apify CLI: brew install apify-cli ...");
    if (run("brew", ["install", "apify-cli"], { stdio: "inherit" }).status === 0) return true;
  }
  if (!has("npm")) return false;
  const prefix = (run("npm", ["prefix", "-g"]).stdout || "").trim();
  try {
    if (!prefix) return false;
    accessSync(prefix, constants.W_OK);
  } catch {
    return false; // the global npm folder needs admin rights: print the command instead
  }
  log("  installing the Apify CLI: npm install -g apify-cli ...");
  return run("npm", ["install", "-g", "apify-cli"], { stdio: "inherit" }).status === 0;
}

// Copies the profile templates into the profile home. Never overwrites a file that is there.
export function initProfile(root, home = profileHome(), log = () => {}) {
  const tpl = join(root, "templates", "profile");
  mkdirSync(home, { recursive: true });
  const made = [];
  for (const name of readdirSync(tpl)) {
    const dest = join(home, name);
    if (existsSync(dest)) continue;
    cpSync(join(tpl, name), dest, { recursive: true });
    made.push(name);
  }
  log(made.length ? `  ok   profile files added in ${home}: ${made.join(", ")}` : `  ok   profile already in ${home}`);
  return made;
}

// npx runs from a temporary cache: keep a stable copy that agents and timers can point at.
function stableHome(root, log) {
  if (!root.split(sep).includes("_npx")) return root;
  const home = join(homedir(), ".contentloop-app");
  rmSync(home, { recursive: true, force: true });
  mkdirSync(home, { recursive: true });
  for (const f of readdirSync(root)) if (f !== "node_modules") cpSync(join(root, f), join(home, f), { recursive: true });
  log(`  ok   stable copy in ${home}  (run it any time: node ${join(home, "scripts", "contentloop.mjs")} <command>)`);
  return home;
}

function installAgent(agent, root, from, log) {
  const src = from || REPO;
  const step = (cmd, args) => {
    log(`  $ ${cmd} ${args.join(" ")}`);
    const r = run(cmd, args);
    const out = `${r.stdout || ""}${r.stderr || ""}`;
    if (r.status !== 0 && !/already/i.test(out)) throw new Error(`"${cmd} ${args.slice(0, 3).join(" ")}" failed: ${out.trim().split("\n").pop()}`);
  };
  if (agent === "claude") {
    if (!has("claude")) throw new Error(`--agent claude: no "claude" command. Inside Claude Code type /plugin marketplace add ${REPO} then /plugin install contentloop@contentloop`);
    step("claude", ["plugin", "marketplace", "add", src]);
    step("claude", ["plugin", "install", "contentloop@contentloop"]);
    return "Claude Code plugin installed: start a new session to load the skills";
  }
  if (agent === "codex") {
    if (!has("codex")) throw new Error(`--agent codex: no "codex" command. Run: codex plugin marketplace add ${REPO} && codex plugin add contentloop@contentloop`);
    step("codex", ["plugin", "marketplace", "add", src]);
    step("codex", ["plugin", "add", "contentloop@contentloop"]);
    return "Codex plugin installed: start a new Codex session to load the skills";
  }
  if (agent === "gemini") {
    if (!has("gemini")) throw new Error(`--agent gemini: no "gemini" command. Run: gemini extensions install https://github.com/${REPO}`);
    step("gemini", ["extensions", "install", from || `https://github.com/${REPO}`, "--consent"]);
    return "Gemini CLI extension installed: restart Gemini CLI";
  }
  return `for ${agent}: read ${join(root, "AGENTS.md")} and follow it (it points to the skills)`;
}

export async function setup({ root, flag, log = console.log }) {
  const noInstall = !!flag("no-install");
  const noLogin = !!flag("no-login");

  // 1. Node
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (nodeMajor < MIN_NODE) throw new Error(`Node ${process.versions.node} is too old: install Node ${MIN_NODE}+ from https://nodejs.org, then run setup again`);
  log(`  ok   node ${process.versions.node}`);

  // 2. Apify CLI
  let cli = apifyCliVersion();
  if (!cli && !noInstall && apifyBin() === "apify" && installApifyCli(log)) cli = apifyCliVersion();
  if (!cli) {
    log("\n  The Apify CLI is missing. Run this, then run setup again:");
    log(`    ${installCliCommand()}`);
    throw new Error("not ready: Apify CLI missing");
  }
  log(`  ok   apify-cli ${cli}`);

  // 3. Apify login (browser sign-in; the token never passes through the agent or the chat)
  let login = apifyLoginToken();
  if (!login.ok && !noLogin && process.stdin.isTTY) {
    log("  opening the Apify sign-in: apify login  (sign in in your browser, then come back here)");
    run(apifyBin(), ["login"], { stdio: "inherit" });
    login = apifyLoginToken();
  }
  if (!login.ok) {
    log(`\n  Apify login: ${login.why}`);
    log("  Run this in your own terminal (it opens your browser), then run setup again:");
    log("    apify login");
    throw new Error("not ready: Apify login missing");
  }

  // 4. The login works with Apify
  const me = await verifyApifyToken(login.token);
  if (!me.ok) throw new Error(`not ready: ${me.why}`);
  log(`  ok   Apify login works (account ${me.username || "ok"})`);

  // 5. Private profile
  initProfile(root, profileHome(), log);

  // 6. Stable copy + agent plugin
  const home = stableHome(root, log);
  const agent = flag("agent");
  if (agent && agent !== true && agent !== "none") log(`  ok   ${installAgent(String(agent), home, flag("from") || "", log)}`);

  log('\n  Next: in a new chat with your agent, say "Set up Contentloop for my channel."');
  return "ready";
}
