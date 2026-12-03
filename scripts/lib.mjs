// Shared helpers for Contentloop scripts. Node 18+, no dependencies.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const APIFY_API = "https://api.apify.com/v2";
export const FETCH_TIMEOUT_MS = 90_000;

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

export const NO_KEY_HELP = [
  "Contentloop needs an Apify API key before it can research anything.",
  "",
  "1. Make a free Apify account: https://apify.com?fpr=khadin (affiliate link; https://apify.com works too)",
  "2. Copy your key: Apify Console -> Settings -> API & Integrations.",
  "3. Save it on your computer (not in an AI chat), one of these ways:",
  '   - add  export APIFY_TOKEN="your-key"  to ~/.zshrc or ~/.bashrc, then open a new terminal',
  `   - or put  APIFY_TOKEN=your-key  in ${join(profileHome(), ".env")} and run  chmod 600  on it`,
  "4. Run  node scripts/check-setup.mjs  again.",
].join("\n");
