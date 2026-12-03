#!/usr/bin/env node
// Contentloop scheduled scan: runs the scrapes listed in <profile home>/scan.json
// and saves raw results for the research skill to analyse.
// Safe for cron: no prompts, spend caps per job and per run, never prints secrets.
//
// Usage:
//   node scripts/scan.mjs --dry-run        show what would run and the max cost
//   node scripts/scan.mjs                  run it
//   node scripts/scan.mjs --only github    run one job by name
//   node scripts/scan.mjs --config path/to/scan.json
//
// Exit codes: 0 ok, 1 a job failed, 2 setup problem, 3 over the spend cap, 4 nothing to run.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { profileHome, loadEnvFile, apifyToken, apifyFetch, fetchWithTimeout, localDate, NO_KEY_HELP } from "./lib.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const v = args[i + 1];
  if (!v || v.startsWith("--")) fail(`${name} needs a value.`, 2);
  return v;
};

function fail(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}

const home = profileHome();
loadEnvFile(home);
const configPath = value("--config") || join(home, "scan.json");
const dryRun = flag("--dry-run");
const only = value("--only");
const today = localDate();

const PLACEHOLDER = /<[^<>]{1,40}>/;
const NAME_RE = /^[A-Za-z0-9_-]{1,40}$/;
const TYPES = new Set(["apify", "github"]);
const TERMINAL = new Set(["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"]);
const MAX_WAIT_MS = 15 * 60 * 1000;
const DEFAULT_TIMEOUT_SECS = 600;
const cents = (usd) => Math.round(Number(usd) * 100);
const usd = (c) => `$${(c / 100).toFixed(2)}`;

if (!existsSync(configPath)) {
  fail(`No scan config at ${configPath}.\nRun the Contentloop onboarding first, or copy templates/profile/scan.json there.`, 2);
}
let config;
try {
  config = JSON.parse(readFileSync(configPath, "utf8"));
} catch (e) {
  fail(`scan.json is not valid JSON: ${e.message}`, 2);
}

const runCapCents = cents(config.maxRunUsd);
if (!Number.isFinite(runCapCents) || runCapCents <= 0) fail("scan.json needs maxRunUsd as a number above 0.", 2);

const allJobs = config.jobs || [];
const names = new Set();
for (const job of allJobs) {
  if (!NAME_RE.test(job.name || "")) fail(`Job name "${job.name}" must be letters, numbers, - or _ (max 40).`, 2);
  if (names.has(job.name)) fail(`Two jobs are named "${job.name}". Names must be unique.`, 2);
  names.add(job.name);
  if (!TYPES.has(job.type)) fail(`Job "${job.name}" has type "${job.type}". Use "apify" or "github".`, 2);
}
if (only && !names.has(only)) fail(`No job named "${only}" in scan.json.`, 2);

const ready = [];
const skipped = [];
for (const job of allJobs.filter((j) => j.enabled !== false && (!only || j.name === only))) {
  const text = JSON.stringify(job.input ?? job.queries ?? "");
  if (PLACEHOLDER.test(text)) skipped.push({ name: job.name, why: "still has a <placeholder>; fill it in scan.json" });
  else if (job.type === "apify" && !(cents(job.maxUsd) >= 1)) skipped.push({ name: job.name, why: "needs maxUsd of at least 0.01" });
  else if (job.type === "apify" && !/^[\w.-]+\/[\w.-]+$/.test(job.actor || "")) skipped.push({ name: job.name, why: 'actor must look like "owner/name"' });
  else ready.push(job);
}

const apifyJobs = ready.filter((j) => j.type === "apify");
const plannedCents = apifyJobs.reduce((sum, j) => sum + cents(j.maxUsd), 0);

console.log(`Contentloop scan, ${today}`);
for (const j of ready) console.log(`  run   ${j.name}${j.type === "apify" ? ` (${j.actor}, max ${usd(cents(j.maxUsd))})` : ""}`);
for (const s of skipped) console.log(`  skip  ${s.name}: ${s.why}`);
console.log(`  max spend this run: ${usd(plannedCents)} (cap ${usd(runCapCents)})`);

if (plannedCents > runCapCents) {
  fail(`Stopped: the jobs could spend ${usd(plannedCents)}, above maxRunUsd ${usd(runCapCents)}. Lower a job's maxUsd or raise maxRunUsd.`, 3);
}
if (!ready.length) {
  console.error("Nothing to run: every job is off or still has placeholders. Fill in scan.json (onboarding can do it).");
  process.exit(dryRun ? 0 : 4);
}
if (dryRun) process.exit(0);

const token = apifyToken();
if (apifyJobs.length && !token) fail(NO_KEY_HELP, 2);

const outDir = join(home, "raw", today);
mkdirSync(outDir, { recursive: true });
const costsFile = join(home, "costs.csv");
if (!existsSync(costsFile)) writeFileSync(costsFile, "date,piece,service,what,units,usd\n");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Best-effort cost: platform usage plus pay-per-event charges when the run reports them.
function runCostUsd(run) {
  let total = Number(run.usageTotalUsd ?? 0);
  const events = run.chargedEventCounts || {};
  const prices = run.pricingInfo?.pricingPerEvent?.actorChargeEvents || {};
  for (const [event, count] of Object.entries(events)) {
    const price = Number(prices[event]?.eventPriceUsd ?? 0);
    if (Number.isFinite(price)) total += price * Number(count || 0);
  }
  return Number.isFinite(total) ? total : 0;
}

async function abortRun(runId) {
  try {
    await apifyFetch(`/actor-runs/${runId}/abort`, { token, method: "POST" });
  } catch {
    /* best effort */
  }
  try {
    return (await apifyFetch(`/actor-runs/${runId}`, { token })).data;
  } catch {
    return null;
  }
}

async function runApify(job) {
  const actorPath = encodeURIComponent(job.actor.replace("/", "~"));
  const timeoutSecs = Math.max(30, Math.min(Number(job.timeoutSecs) || DEFAULT_TIMEOUT_SECS, 3600));
  const cap = (cents(job.maxUsd) / 100).toFixed(2);
  const started = await apifyFetch(
    `/acts/${actorPath}/runs?waitForFinish=60&timeout=${timeoutSecs}&maxTotalChargeUsd=${cap}`,
    { token, method: "POST", body: job.input },
  );
  let run = started.data;
  const deadline = Date.now() + MAX_WAIT_MS;
  let transientErrors = 0;
  while (!TERMINAL.has(run.status)) {
    if (Date.now() > deadline) {
      const last = await abortRun(run.id);
      const err = new Error(`still running after 15 min; aborted run ${run.id}`);
      err.usd = last ? runCostUsd(last) : 0;
      throw err;
    }
    try {
      run = (await apifyFetch(`/actor-runs/${run.id}?waitForFinish=60`, { token })).data;
      transientErrors = 0;
    } catch (e) {
      if (++transientErrors > 3 || (e.status && e.status < 500)) {
        const last = await abortRun(run.id);
        e.usd = last ? runCostUsd(last) : 0;
        throw e;
      }
      await sleep(5000);
    }
  }
  const items = await apifyFetch(`/datasets/${run.defaultDatasetId}/items?clean=true&format=json`, { token });
  return { status: run.status, items: Array.isArray(items) ? items : [], usd: runCostUsd(run), runId: run.id };
}

async function runGithub(job) {
  const days = Math.max(1, Number(job.createdWithinDays) || 30);
  const limit = Math.max(1, Math.min(Number(job.limit) || 15, 100));
  const since = localDate(new Date(Date.now() - days * 864e5));
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "contentloop-scan" };
  const ghToken = (process.env.GITHUB_TOKEN || "").trim();
  if (ghToken) headers.Authorization = `Bearer ${ghToken}`;
  const byRepo = new Map();
  for (const q of job.queries || []) {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(`${q} created:>${since}`)}&sort=stars&order=desc&per_page=${limit}`;
    const res = await fetchWithTimeout(url, { headers });
    if (res.status === 403 || res.status === 429) throw new Error(`GitHub rate limit for "${q}". Set GITHUB_TOKEN or scan fewer queries.`);
    if (!res.ok) throw new Error(`GitHub ${res.status} for "${q}"`);
    const data = await res.json();
    for (const r of data.items || []) {
      if (byRepo.has(r.full_name)) continue;
      const ageDays = Math.max(1, (Date.now() - Date.parse(r.created_at)) / 864e5);
      byRepo.set(r.full_name, {
        query: q,
        repo: r.full_name,
        url: r.html_url,
        description: r.description,
        stars: r.stargazers_count,
        createdAt: r.created_at,
        starsPerDay: Math.round((r.stargazers_count / ageDays) * 10) / 10,
      });
    }
    await sleep(1500);
  }
  const items = [...byRepo.values()].sort((a, b) => b.starsPerDay - a.starsPerDay);
  return { status: "SUCCEEDED", items, usd: 0 };
}

const csvSafe = (s) => String(s).replace(/[,\r\n]/g, " ");
const summary = { date: today, jobs: [], totalUsd: 0 };
let spentCents = 0;

for (const job of ready) {
  if (job.type === "apify" && spentCents >= runCapCents) {
    summary.jobs.push({ name: job.name, status: "SKIPPED", error: "run spend cap reached" });
    console.log(`  skip  ${job.name}: run spend cap reached`);
    continue;
  }
  try {
    const result = job.type === "github" ? await runGithub(job) : await runApify(job);
    const ok = result.status === "SUCCEEDED";
    const file = join(outDir, `${job.name}${ok ? "" : ".partial"}.json`);
    writeFileSync(file, JSON.stringify(result.items, null, 2));
    spentCents += cents(result.usd);
    summary.totalUsd += result.usd;
    summary.jobs.push({ name: job.name, status: ok ? "SUCCEEDED" : "ERROR", runStatus: result.status, items: result.items.length, usd: result.usd });
    if (job.type === "apify") appendFileSync(costsFile, `${today},scheduled-scan,apify,${csvSafe(job.name)},${result.items.length},${result.usd.toFixed(4)}\n`);
    console.log(`  ${ok ? "done " : "error"} ${job.name}: ${result.items.length} items, ~$${result.usd.toFixed(3)} (${result.status})`);
    if (job.type === "apify" && cents(result.usd) > cents(job.maxUsd)) console.log(`  warn  ${job.name} cost more than its maxUsd; check the actor's pricing.`);
  } catch (e) {
    const spent = Number(e.usd || 0);
    spentCents += cents(spent);
    summary.totalUsd += spent;
    if (job.type === "apify" && spent) appendFileSync(costsFile, `${today},scheduled-scan,apify,${csvSafe(job.name)}-failed,0,${spent.toFixed(4)}\n`);
    summary.jobs.push({ name: job.name, status: "ERROR", error: e.message, usd: spent });
    console.log(`  error ${job.name}: ${e.message}`);
  }
}

summary.skipped = skipped;
summary.note = "Costs are estimates from the run data; Apify Console shows the exact bill.";
const summaryName = only ? `_summary-${only}.json` : "_summary.json";
writeFileSync(join(outDir, summaryName), JSON.stringify(summary, null, 2));
console.log(`Saved to ${outDir}. Spent about $${summary.totalUsd.toFixed(3)}.`);
console.log("Next: ask your AI agent to \"analyse today's Contentloop scan\" (research skill, scheduled mode).");
process.exit(summary.jobs.some((j) => j.status === "ERROR") ? 1 : 0);
