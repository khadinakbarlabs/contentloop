// Contentloop researches only with Khadin Akbar's six Apify actors (VibeLeads is allowed only for
// client finding). These tests check the allowlist in code, in scan.mjs / check-setup.mjs (as child
// processes), and in every shipped file.
// No network: every child process uses a fake, logged-out Apify CLI and a temp profile home.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_ACTORS,
  RESEARCH_ACTORS,
  LEADS_ACTOR,
  isAllowedActor,
  isResearchActor,
  assertAllowedActor,
  normalizeActorId,
  resolveInputMacros,
  localDate,
} from "../scripts/lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN = join(ROOT, "scripts", "scan.mjs");
const CHECK = join(ROOT, "scripts", "check-setup.mjs");
const FAKE_APIFY = join(ROOT, "tests", "fixtures", "fake-apify.mjs");

const EXPECTED = [
  "khadinakbar/instagram-reels-scraper",
  "khadinakbar/tiktok-video-search-scraper",
  "khadinakbar/youtube-shorts-scraper",
  "khadinakbar/youtube-transcript-extractor",
  "khadinakbar/google-trends-scraper",
  "khadinakbar/github-deep-scraper",
];
const OLD_ACTORS = [
  "apify/instagram-reel-scraper",
  "apify/google-trends-scraper",
  "clockworks/tiktok-scraper",
  "streamers/youtube-scraper",
];

function tempHome() {
  return mkdtempSync(join(tmpdir(), "contentloop-test-"));
}

function run(script, args, home) {
  const env = { ...process.env, CONTENTLOOP_HOME: home, CONTENTLOOP_APIFY_BIN: FAKE_APIFY, FAKE_APIFY_MODE: "logged-out" };
  const res = spawnSync(process.execPath, [script, ...args], { env, encoding: "utf8", timeout: 30_000 });
  return { code: res.status, out: `${res.stdout}\n${res.stderr}` };
}

function writeConfig(home, jobs, maxRunUsd = 1) {
  const file = join(home, "scan.json");
  writeFileSync(file, JSON.stringify({ maxRunUsd, jobs }, null, 2));
  return file;
}

function exists(path) {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}

const job = (actor, extra = {}) => ({
  name: "job1",
  type: "apify",
  actor,
  enabled: true,
  maxUsd: 0.1,
  input: { keywords: ["ai agents"] },
  ...extra,
});

test("RESEARCH_ACTORS is exactly the six khadinakbar actors; ALLOWED_ACTORS adds only VibeLeads; neither can change", () => {
  assert.deepEqual([...RESEARCH_ACTORS], EXPECTED);
  assert.equal(LEADS_ACTOR, "khadinakbar/vibeleads");
  assert.deepEqual([...ALLOWED_ACTORS], [...EXPECTED, "khadinakbar/vibeleads"]);
  for (const list of [RESEARCH_ACTORS, ALLOWED_ACTORS]) {
    assert.ok(Object.isFrozen(list));
    assert.throws(() => list.push("someone/else"), TypeError);
  }
});

test("VibeLeads is allowed for client finding but is not a research actor", () => {
  assert.equal(isAllowedActor("khadinakbar/vibeleads"), true);
  assert.equal(isAllowedActor("KhadinAkbar~VibeLeads"), true);
  assert.equal(isResearchActor("khadinakbar/vibeleads"), false);
  assert.throws(() => assertAllowedActor("khadinakbar/vibeleads", "leads"), /does not belong in a research scan/);
});

test("isAllowedActor accepts the six in slash, tilde and mixed case form", () => {
  for (const id of EXPECTED) {
    assert.equal(isAllowedActor(id), true, id);
    assert.equal(isAllowedActor(id.replace("/", "~")), true, `${id} with ~`);
    assert.equal(isAllowedActor(` ${id.toUpperCase()} `), true, `${id} upper case`);
  }
  assert.equal(normalizeActorId("KhadinAkbar~Google-Trends-Scraper"), "khadinakbar/google-trends-scraper");
});

test("isAllowedActor rejects old third-party actors, look-alikes, raw ids and empty values", () => {
  const bad = [
    ...OLD_ACTORS,
    "khadinakbar/instagram-trending-reels-scraper",
    "khadinakbar/vibeleads-v2",
    "khadinakbar/google-trends-scraper-v2",
    "evil/khadinakbar/google-trends-scraper",
    "notkhadinakbar/google-trends-scraper",
    "yIPnv2aKGDmRmgoy1",
    "",
    null,
    undefined,
  ];
  for (const id of bad) assert.equal(isAllowedActor(id), false, String(id));
});

test("assertAllowedActor throws a clear message naming the job and every allowed actor", () => {
  assert.equal(assertAllowedActor("khadinakbar~github-deep-scraper"), "khadinakbar/github-deep-scraper");
  assert.throws(
    () => assertAllowedActor("clockworks/tiktok-scraper", "tiktok"),
    (err) => {
      assert.equal(err.code, "ACTOR_NOT_ALLOWED");
      assert.match(err.message, /Job "tiktok" uses actor "clockworks\/tiktok-scraper"/);
      assert.match(err.message, /only runs these Apify actors/);
      for (const id of EXPECTED) assert.ok(err.message.includes(id), id);
      assert.ok(!err.message.includes("vibeleads"), "VibeLeads is not offered for research");
      return true;
    },
  );
});

test("resolveInputMacros turns $daysAgo:N into a date without changing the original", () => {
  const now = new Date(2026, 11, 4, 12, 0, 0);
  const input = { createdAfter: "$daysAgo:30", queries: ["$daysAgo:1", "ai agents"], nested: { keep: "$daysAgo:x", n: 5 } };
  const copy = structuredClone(input);
  const out = resolveInputMacros(input, now);
  assert.equal(out.createdAfter, localDate(new Date(2026, 10, 4, 12)));
  assert.equal(out.queries[0], "2026-12-03");
  assert.equal(out.queries[1], "ai agents");
  assert.equal(out.nested.keep, "$daysAgo:x");
  assert.equal(out.nested.n, 5);
  assert.deepEqual(input, copy);
});

test("the scan.json template uses only allowed actors, and all six of them", () => {
  const tpl = JSON.parse(readFileSync(join(ROOT, "templates", "profile", "scan.json"), "utf8"));
  const actors = tpl.jobs.map((j) => {
    assert.equal(j.type, "apify", j.name);
    assert.ok(isAllowedActor(j.actor), `${j.name}: ${j.actor}`);
    return normalizeActorId(j.actor);
  });
  assert.deepEqual([...new Set(actors)].sort(), [...EXPECTED].sort());
  const caps = tpl.jobs.reduce((sum, j) => sum + Math.round(j.maxUsd * 100), 0);
  assert.ok(caps <= Math.round(tpl.maxRunUsd * 100), "job caps fit under maxRunUsd");
});

test("no shipped file names a scraper actor outside the allowlist", () => {
  const skip = new Set([".git", "node_modules", "tests"]);
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(md|json|mjs|js|py|ya?ml|txt|example)$/.test(name)) files.push(path);
    }
  };
  walk(ROOT);
  // owner/name or owner~name where the name looks like an Apify actor.
  const ACTOR_RE = /\b([a-z0-9][a-z0-9_.-]*)[/~]([a-z0-9][a-z0-9-]*-(?:scraper|extractor|crawler|actor))\b/gi;
  const offenders = [];
  for (const file of files) {
    const rel = relative(ROOT, file);
    if (rel === "CHANGELOG.md") continue; // history may name the actors that were replaced
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(ACTOR_RE)) {
      const id = `${m[1]}/${m[2]}`;
      if (!isAllowedActor(id)) offenders.push(`${rel}: ${m[0]}`);
    }
    for (const old of OLD_ACTORS) if (text.includes(old)) offenders.push(`${rel}: ${old}`);
  }
  assert.deepEqual(offenders, []);
});

test("scan.mjs refuses a non-allowed actor before any network call, even in --dry-run", () => {
  const home = tempHome();
  try {
    for (const actor of [...OLD_ACTORS, "khadinakbar/vibeleads"]) {
      const config = writeConfig(home, [job(actor)]);
      for (const args of [["--dry-run"], []]) {
        const { code, out } = run(SCAN, [...args, "--config", config], home);
        assert.equal(code, 2, `${actor} ${args}`);
        assert.ok(out.includes(`uses actor "${actor}"`), out);
        assert.match(out, /only runs these Apify actors/);
      }
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("scan.mjs refuses the whole scan when a disabled job names another actor", () => {
  const home = tempHome();
  try {
    const config = writeConfig(home, [
      job("khadinakbar/google-trends-scraper"),
      job("apify/google-trends-scraper", { name: "old", enabled: false }),
    ]);
    const { code, out } = run(SCAN, ["--dry-run", "--config", config], home);
    assert.equal(code, 2);
    assert.match(out, /Job "old" uses actor "apify\/google-trends-scraper"/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("scan.mjs explains how to move an old github job to the GitHub actor", () => {
  const home = tempHome();
  try {
    const config = writeConfig(home, [{ name: "gh", type: "github", queries: ["ai agent"] }]);
    const { code, out } = run(SCAN, ["--dry-run", "--config", config], home);
    assert.equal(code, 2);
    assert.match(out, /removed in 0\.3\.0/);
    assert.match(out, /khadinakbar\/github-deep-scraper/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("scan.mjs accepts allowed actors in tilde form and plans their caps", () => {
  const home = tempHome();
  try {
    const config = writeConfig(home, [job("khadinakbar~google-trends-scraper")]);
    const { code, out } = run(SCAN, ["--dry-run", "--config", config], home);
    assert.equal(code, 0, out);
    assert.match(out, /run {3}job1 \(khadinakbar~google-trends-scraper, max \$0\.10\)/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("scan.mjs will not run without an Apify CLI login and says how to log in", () => {
  const home = tempHome();
  try {
    const config = writeConfig(home, [job("khadinakbar/google-trends-scraper")]);
    const { code, out } = run(SCAN, ["--config", config], home);
    assert.equal(code, 2);
    assert.match(out, /Apify login check failed: not logged in/);
    assert.match(out, /apify login/);
    assert.doesNotMatch(out, /APIFY_TOKEN=/);
    assert.equal(exists(join(home, "raw")), false, "nothing saved");
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test("check-setup.mjs is not ready without an Apify login and flags a scan.json with another actor", () => {
  const home = tempHome();
  try {
    mkdirSync(home, { recursive: true });
    writeConfig(home, [job("clockworks/tiktok-scraper", { name: "tiktok" })]);
    const { code, out } = run(CHECK, [], home);
    assert.equal(code, 1);
    assert.match(out, /OK   Apify CLI: apify-cli 1\.13\.0/);
    assert.match(out, /NEED Apify login: not logged in/);
    assert.match(out, /NEED Scan config: jobs tiktok use an actor Contentloop does not run/);
    assert.match(out, /Nothing else runs until they are OK/);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
