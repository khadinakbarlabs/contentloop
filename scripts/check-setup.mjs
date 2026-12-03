#!/usr/bin/env node
// Contentloop setup check. Exit 0 = ready to research. Never prints secrets.
// Usage: node scripts/check-setup.mjs [--json]
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { profileHome, loadEnvFile, apifyToken, apifyFetch, NO_KEY_HELP } from "./lib.mjs";

const asJson = process.argv.includes("--json");
const home = profileHome();
loadEnvFile(home);

function has(cmd, args = ["--version"]) {
  try {
    execFileSync(cmd, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const checks = [];
const add = (name, ok, note, required = false) => checks.push({ name, ok, note, required });

const major = Number(process.versions.node.split(".")[0]);
add("Node.js 18 or newer", major >= 18, `found ${process.versions.node}`, true);

const token = apifyToken();
if (!token) {
  add("Apify API key", false, "APIFY_TOKEN is not set", true);
} else {
  try {
    const me = await apifyFetch("/users/me", { token });
    const plan = me?.data?.plan?.id ? `, plan ${me.data.plan.id}` : "";
    add("Apify API key", true, `works (account ${me?.data?.username || "ok"}${plan})`, true);
  } catch (e) {
    const why = e.status === 401 ? "key was rejected: copy it again from Apify Console" : e.message;
    add("Apify API key", false, why, true);
  }
}

const hasProfile = existsSync(join(home, "profile.md"));
const hasScan = existsSync(join(home, "scan.json"));
add("Profile", hasProfile, hasProfile ? home : `none yet at ${home} (onboarding makes it)`);
add("Scan config", hasScan, hasScan ? "scan.json found" : "none yet (onboarding makes it)");
const hasGh = has("gh");
const hasFfmpeg = has("ffmpeg", ["-version"]);
add("GitHub CLI (optional)", hasGh, hasGh ? "found" : "not found: GitHub scans use the public API instead");
add("ffmpeg (optional, video checks)", hasFfmpeg, hasFfmpeg ? "found" : "not found: only needed to check rendered videos");

const ready = checks.filter((c) => c.required).every((c) => c.ok);

if (asJson) {
  console.log(JSON.stringify({ ready, profileHome: home, checks }, null, 2));
} else {
  console.log("Contentloop setup check\n");
  for (const c of checks) console.log(`${c.ok ? "OK  " : c.required ? "NEED" : "--  "} ${c.name}: ${c.note}`);
  console.log("");
  if (!token) console.log(NO_KEY_HELP + "\n");
  console.log(ready ? "Ready. Research and scheduled scans can run." : "Not ready yet. Fix the NEED lines above.");
}
process.exit(ready ? 0 : 1);
