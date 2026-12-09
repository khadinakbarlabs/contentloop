// Contentloop doctor: checks everything research needs. Never prints secrets.
// Required: Node 20+, the Apify CLI, a working `apify login`, and (if present) a scan.json
// that names only research actors.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import {
  profileHome,
  loadEnvFile,
  apifyCliVersion,
  apifyLoginToken,
  verifyApifyToken,
  isResearchActor,
  RESEARCH_ACTORS,
  NO_LOGIN_HELP,
  installCliCommand,
} from "./lib.mjs";

export const MIN_NODE = 20;
const WIN = process.platform === "win32";

const has = (cmd, args = ["--version"]) =>
  spawnSync(cmd, args, { stdio: "ignore", shell: WIN, timeout: 20_000 }).status === 0;

function scanConfigCheck(home) {
  const scanPath = join(home, "scan.json");
  if (!existsSync(scanPath)) return { ok: false, note: "none yet (onboarding makes it)", required: false };
  try {
    const jobs = JSON.parse(readFileSync(scanPath, "utf8")).jobs || [];
    const bad = jobs.filter((j) => j.type !== "apify" || !isResearchActor(j.actor)).map((j) => j.name || "(no name)");
    if (bad.length) {
      return {
        ok: false,
        required: true,
        note: `jobs ${bad.join(", ")} use an actor Contentloop does not run. Allowed: ${RESEARCH_ACTORS.join(", ")}`,
      };
    }
    return { ok: true, required: false, note: "scan.json found, every job uses an allowed actor" };
  } catch (e) {
    return { ok: false, required: true, note: `scan.json is not valid JSON: ${e.message}` };
  }
}

// Returns { ready, profileHome, checks, account }. With { offline: true } the login is not checked with Apify.
export async function doctor({ offline = false } = {}) {
  const home = profileHome();
  loadEnvFile(home);
  const checks = [];
  const add = (name, ok, note, required = false) => checks.push({ name, ok, note, required });

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const nodeOk = nodeMajor >= MIN_NODE;
  add("Node.js", nodeOk, nodeOk ? process.versions.node : `${process.versions.node}: needs ${MIN_NODE}+ (https://nodejs.org)`, true);

  const cli = apifyCliVersion();
  add("Apify CLI", !!cli, cli ? `apify-cli ${cli}` : `not installed: ${installCliCommand()}`, true);

  let account = null;
  if (!cli) {
    add("Apify login", false, "install the Apify CLI first", true);
  } else {
    const login = apifyLoginToken();
    if (!login.ok) {
      add("Apify login", false, `${login.why}: run  apify login`, true);
    } else if (offline) {
      add("Apify login", true, "logged in (not checked with Apify: --offline)", true);
    } else {
      const me = await verifyApifyToken(login.token);
      account = me.ok ? { username: me.username, plan: me.plan } : null;
      add("Apify login", me.ok, me.ok ? `works (account ${me.username || "ok"}${me.plan ? `, plan ${me.plan}` : ""})` : me.why, true);
    }
  }

  const hasProfile = existsSync(join(home, "profile.md"));
  add("Profile", hasProfile, hasProfile ? home : `none yet at ${home} (onboarding makes it)`);
  const scan = scanConfigCheck(home);
  add("Scan config", scan.ok, scan.note, scan.required);
  const ff = has("ffmpeg", ["-version"]);
  add("ffmpeg (optional, video checks)", ff, ff ? "found" : "not found: only needed to check rendered videos");

  const ready = checks.filter((c) => c.required).every((c) => c.ok);
  return { ready, profileHome: home, checks, account };
}

export function printDoctor(result) {
  console.log("Contentloop doctor\n");
  for (const c of result.checks) console.log(`${c.ok ? "OK  " : c.required ? "NEED" : "--  "} ${c.name}: ${c.note}`);
  console.log("");
  const apifyBad = result.checks.some((c) => c.name.startsWith("Apify") && !c.ok);
  if (apifyBad) console.log(NO_LOGIN_HELP + "\n");
  console.log(
    result.ready
      ? "Ready. Research and scheduled scans can run."
      : "Not ready yet. Fix the NEED lines above. Nothing else runs until they are OK.",
  );
}
