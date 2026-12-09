// Shared helpers for Contentloop scripts. Node 20+, no dependencies.
// Apify access comes only from the Apify CLI login (`apify login`). The token is read into memory with
// `apify auth token`, sent only to api.apify.com, and never printed or written anywhere.
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

export const APIFY_API = "https://api.apify.com/v2";
export const FETCH_TIMEOUT_MS = 90_000;

// The research actors: the only ones scan.json may name. Change this list (and its test) to add one.
export const RESEARCH_ACTORS = Object.freeze([
  "khadinakbar/instagram-reels-scraper",
  "khadinakbar/tiktok-video-search-scraper",
  "khadinakbar/youtube-shorts-scraper",
  "khadinakbar/youtube-transcript-extractor",
  "khadinakbar/google-trends-scraper",
  "khadinakbar/github-deep-scraper",
]);

// VibeLeads finds clients for the `clients` skill. It is never part of a research scan.
export const LEADS_ACTOR = "khadinakbar/vibeleads";

// Every Apify actor Contentloop will run anywhere: the research actors plus VibeLeads.
export const ALLOWED_ACTORS = Object.freeze([...RESEARCH_ACTORS, LEADS_ACTOR]);

// "Owner~Name" and "owner/name" are the same actor on Apify; compare in one form.
export function normalizeActorId(actor) {
  return String(actor ?? "").trim().toLowerCase().replace("~", "/");
}

export function isAllowedActor(actor) {
  return ALLOWED_ACTORS.includes(normalizeActorId(actor));
}

// scan.json jobs may use only the research actors.
export function isResearchActor(actor) {
  return RESEARCH_ACTORS.includes(normalizeActorId(actor));
}

export function actorNotAllowedMessage(actor, jobName) {
  const where = jobName ? `Job "${jobName}" uses` : "Refused:";
  const leads = normalizeActorId(actor) === LEADS_ACTOR
    ? ["VibeLeads finds clients (the clients skill); it does not belong in a research scan."]
    : [];
  return [
    `${where} actor "${actor || "(none)"}". Contentloop only runs these Apify actors for research:`,
    ...RESEARCH_ACTORS.map((a) => `  - ${a}`),
    ...leads,
    "Change the actor in scan.json (templates/profile/scan.json shows each one with its inputs).",
  ].join("\n");
}

export function assertAllowedActor(actor, jobName) {
  if (!isResearchActor(actor)) {
    const err = new Error(actorNotAllowedMessage(actor, jobName));
    err.code = "ACTOR_NOT_ALLOWED";
    throw err;
  }
  return normalizeActorId(actor);
}

// scan.json values like "$daysAgo:30" become a date (YYYY-MM-DD) 30 days back, so
// date filters such as createdAfter stay fresh on a timer. Returns a new object.
const DAYS_AGO_RE = /^\$daysAgo:(\d{1,4})$/;
export function resolveInputMacros(value, now = new Date()) {
  if (typeof value === "string") {
    const m = value.match(DAYS_AGO_RE);
    return m ? localDate(new Date(now.getTime() - Number(m[1]) * 864e5)) : value;
  }
  if (Array.isArray(value)) return value.map((v) => resolveInputMacros(v, now));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveInputMacros(v, now)]));
  }
  return value;
}

export function profileHome() {
  return process.env.CONTENTLOOP_HOME || join(homedir(), ".contentloop");
}

// Local calendar date (YYYY-MM-DD), so a 3am cron run lands in today's folder.
export function localDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Load KEY=value lines from <profile home>/.env without overriding real env vars.
// Accepts "export KEY=value", quotes and trailing " # comments". Values are never printed.
export function loadEnvFile(home = profileHome()) {
  const file = join(home, ".env");
  if (!existsSync(file)) return false;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m || process.env[m[1]]) continue;
    let value = m[2].trim();
    if (/^["']/.test(value)) value = value.replace(/^(["'])(.*)\1.*$/, "$2");
    else value = value.replace(/\s+#.*$/, "").trim();
    process.env[m[1]] = value;
  }
  return true;
}

// ---- Apify CLI ----------------------------------------------------------------------------------
// CONTENTLOOP_APIFY_BIN points at another apify binary (tests use a fake one).
const WIN = process.platform === "win32";
export const apifyBin = () => process.env.CONTENTLOOP_APIFY_BIN || "apify";

// Runs the Apify CLI. APIFY_TOKEN is removed from its environment so only the `apify login`
// account is used: the login is the one way in.
export function runApifyCli(args, { timeout = 60_000 } = {}) {
  const env = { ...process.env, NO_COLOR: "1", APIFY_CLI_DISABLE_TELEMETRY: "1" };
  delete env.APIFY_TOKEN;
  const bin = apifyBin();
  const node = /\.m?js$/.test(bin);
  const res = spawnSync(node ? process.execPath : bin, node ? [bin, ...args] : args, {
    encoding: "utf8",
    timeout,
    env,
    shell: WIN && !node,
  });
  return { code: res.error ? null : res.status, stdout: res.stdout || "", stderr: res.stderr || "", error: res.error };
}

// "apify-cli/1.13.0 (...)" -> "1.13.0"; null when the CLI is not installed.
export function apifyCliVersion() {
  const r = runApifyCli(["--version"], { timeout: 30_000 });
  if (r.code !== 0) return null;
  const m = `${r.stdout}\n${r.stderr}`.match(/apify-cli\/(\d+\.\d+\.\d+)/);
  return m ? m[1] : "unknown";
}

// The CLI's own error line ("Error: The stored API token ... was rejected ..."), without warnings.
function cliError(r) {
  // Skip system noise (for example certificate warnings) and the CLI's "old version" notice.
  const noise = /warning|npm install|↪|trust settings|certificate/i;
  const lines = `${r.stderr}\n${r.stdout}`.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !noise.test(l));
  const err = lines.filter((l) => /^error:/i.test(l)).pop() || lines.pop();
  return (err || "no output").replace(/apify_api_[A-Za-z0-9]+/g, "<hidden>").slice(0, 200);
}

// Reads the token of the logged-in Apify CLI account into memory. Never printed.
// Returns { ok, token, why }.
export function apifyLoginToken() {
  if (!apifyCliVersion()) return { ok: false, token: null, why: "the Apify CLI is not installed", missing: "cli" };
  const r = runApifyCli(["auth", "token"]);
  if (r.code !== 0) return { ok: false, token: null, why: `not logged in (${cliError(r)})`, missing: "login" };
  const token = r.stdout.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^[A-Za-z0-9_-]{20,}$/.test(l)).pop();
  if (!token) return { ok: false, token: null, why: "the Apify CLI gave no token: run  apify login  again", missing: "login" };
  return { ok: true, token, why: null };
}

// Kept for old callers: the token now always comes from the Apify CLI login.
export function apifyToken() {
  return apifyLoginToken().token;
}

export function fetchWithTimeout(url, options = {}, ms = FETCH_TIMEOUT_MS) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(ms) });
}

export async function apifyFetch(path, { token, method = "GET", body } = {}) {
  const res = await fetchWithTimeout(`${APIFY_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text.slice(0, 300) };
  }
  if (!res.ok) {
    const msg = data?.error?.message || data?.raw || res.statusText;
    const err = new Error(`Apify ${res.status}: ${msg}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Checks the key with Apify (GET /users/me). Returns { ok, username, plan, why }. Never echoes the key.
export async function verifyApifyToken(token) {
  if (!token) return { ok: false, why: "no Apify login: run  apify login" };
  try {
    const me = await apifyFetch("/users/me", { token });
    return { ok: true, username: me?.data?.username || null, plan: me?.data?.plan?.id || null };
  } catch (e) {
    const why = e.status === 401 ? "Apify rejected the login: run  apify login  again" : e.message;
    return { ok: false, why };
  }
}

export const INSTALL_CLI = {
  mac: "brew install apify-cli    (or: npm install -g apify-cli)",
  win: "npm install -g apify-cli",
  linux: "npm install -g apify-cli",
};
export const installCliCommand = () => INSTALL_CLI[process.platform === "darwin" ? "mac" : WIN ? "win" : "linux"];

export const NO_LOGIN_HELP = [
  "Contentloop needs you logged in to the Apify CLI before research can run.",
  "",
  "1. Make a free Apify account: https://apify.com?fpr=khadin (affiliate link; https://apify.com works too)",
  `2. Install the Apify CLI:  ${installCliCommand()}`,
  "3. Log in:  apify login",
  "   Your browser opens. Sign in to Apify and approve. No key to copy, nothing to paste into a chat.",
  "4. Run  npx -y github:khadinakbarlabs/contentloop doctor  (or  node scripts/contentloop.mjs doctor) again.",
].join("\n");

// Old name, same text.
export const NO_KEY_HELP = NO_LOGIN_HELP;
