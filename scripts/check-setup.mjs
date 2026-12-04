#!/usr/bin/env node
// Contentloop setup check. Exit 0 = ready. Never prints secrets.
// Run first in every session: nothing else in Contentloop runs until the Apify key works.
// Usage: node scripts/check-setup.mjs [--json]
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { profileHome, loadEnvFile, apifyToken, verifyApifyToken, isAllowedActor, ALLOWED_ACTORS, NO_KEY_HELP } from "./lib.mjs";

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
const key = await verifyApifyToken(token);
if (key.ok) {
  const plan = key.plan ? `, plan ${key.plan}` : "";
  add("Apify API key", true, `works (account ${key.username || "ok"}${plan})`, true);
} else {
  add("Apify API key", false, key.why, true);
}

const hasProfile = existsSync(join(home, "profile.md"));
const scanPath = join(home, "scan.json");
const hasScan = existsSync(scanPath);
add("Profile", hasProfile, hasProfile ? home : `none yet at ${home} (onboarding makes it)`);
if (!hasScan) {
  add("Scan config", false, "none yet (onboarding makes it)");
} else {
  // A scan.json that names any other actor blocks research until it is fixed.
  let bad = [];
  let parseError = null;
  try {
    const jobs = JSON.parse(readFileSync(scanPath, "utf8")).jobs || [];
    bad = jobs.filter((j) => j.type !== "apify" || !isAllowedActor(j.actor)).map((j) => j.name || "(no name)");
  } catch (e) {
    parseError = e.message;
  }
  if (parseError) add("Scan config", false, `scan.json is not valid JSON: ${parseError}`, true);
  else if (bad.length) add("Scan config", false, `jobs ${bad.join(", ")} use an actor Contentloop does not run. Allowed: ${ALLOWED_ACTORS.join(", ")}`, true);
  else add("Scan config", true, "scan.json found, every job uses an allowed actor");
}
const hasFfmpeg = has("ffmpeg", ["-version"]);
add("ffmpeg (optional, video checks)", hasFfmpeg, hasFfmpeg ? "found" : "not found: only needed to check rendered videos");

const ready = checks.filter((c) => c.required).every((c) => c.ok);

if (asJson) {
  console.log(JSON.stringify({ ready, profileHome: home, checks }, null, 2));
} else {
  console.log("Contentloop setup check\n");
  for (const c of checks) console.log(`${c.ok ? "OK  " : c.required ? "NEED" : "--  "} ${c.name}: ${c.note}`);
  console.log("");
  if (!key.ok) console.log(NO_KEY_HELP + "\n");
  console.log(ready ? "Ready. Research and scheduled scans can run." : "Not ready yet. Fix the NEED lines above. Nothing else runs until they are OK.");
}
process.exit(ready ? 0 : 1);
