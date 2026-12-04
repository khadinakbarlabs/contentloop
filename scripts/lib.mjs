// Shared helpers for Contentloop scripts. Node 18+, no dependencies.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const APIFY_API = "https://api.apify.com/v2";
export const FETCH_TIMEOUT_MS = 90_000;

// The only Apify actors Contentloop will run. Change this list (and its test) to add one.
export const ALLOWED_ACTORS = Object.freeze([
  "khadinakbar/instagram-reels-scraper",
  "khadinakbar/tiktok-video-search-scraper",
  "khadinakbar/youtube-shorts-scraper",
  "khadinakbar/youtube-transcript-extractor",
  "khadinakbar/google-trends-scraper",
  "khadinakbar/github-deep-scraper",
]);

// "Owner~Name" and "owner/name" are the same actor on Apify; compare in one form.
export function normalizeActorId(actor) {
  return String(actor ?? "").trim().toLowerCase().replace("~", "/");
}

export function isAllowedActor(actor) {
  return ALLOWED_ACTORS.includes(normalizeActorId(actor));
}

export function actorNotAllowedMessage(actor, jobName) {
  const where = jobName ? `Job "${jobName}" uses` : "Refused:";
  return [
    `${where} actor "${actor || "(none)"}". Contentloop only runs these Apify actors:`,
    ...ALLOWED_ACTORS.map((a) => `  - ${a}`),
    "Change the actor in scan.json (templates/profile/scan.json shows each one with its inputs).",
  ].join("\n");
}

export function assertAllowedActor(actor, jobName) {
  if (!isAllowedActor(actor)) {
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

export function apifyToken() {
  const token = (process.env.APIFY_TOKEN || "").trim();
  return token || null;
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
  if (!token) return { ok: false, why: "APIFY_TOKEN is not set" };
  try {
    const me = await apifyFetch("/users/me", { token });
    return { ok: true, username: me?.data?.username || null, plan: me?.data?.plan?.id || null };
  } catch (e) {
    const why = e.status === 401 ? "key was rejected: copy it again from Apify Console" : e.message;
    return { ok: false, why };
  }
}

export const NO_KEY_HELP = [
  "Contentloop needs your Apify API key before it can do anything else.",
  "",
  "1. Make a free Apify account: https://apify.com?fpr=khadin (affiliate link; https://apify.com works too)",
  "2. Copy your key: Apify Console -> Settings -> API & Integrations.",
  "3. Save it on your computer (not in an AI chat), one of these ways:",
  '   - add  export APIFY_TOKEN="your-key"  to ~/.zshrc or ~/.bashrc, then open a new terminal',
  `   - or put  APIFY_TOKEN=your-key  in ${join(profileHome(), ".env")} and run  chmod 600  on it`,
  "4. Run  node scripts/check-setup.mjs  again.",
].join("\n");
