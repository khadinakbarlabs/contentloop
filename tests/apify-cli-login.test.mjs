// Research needs the Apify CLI and `apify login`. These tests use a fake CLI (tests/fixtures/fake-apify.mjs)
// and never touch the network: the doctor runs with --offline and setup stops before the Apify check.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = join(ROOT, "scripts", "contentloop.mjs");
const FAKE = join(ROOT, "tests", "fixtures", "fake-apify.mjs");
const FAKE_TOKEN = "apify_api_FAKEtoken0123456789abcdef";

function run(args, { mode = "logged-out", bin = FAKE, home, env = {} } = {}) {
  const res = spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    timeout: 30_000,
    env: { ...process.env, CONTENTLOOP_HOME: home, CONTENTLOOP_APIFY_BIN: bin, FAKE_APIFY_MODE: mode, ...env },
  });
  return { code: res.status, out: `${res.stdout}\n${res.stderr}` };
}

function withHome(fn) {
  const home = mkdtempSync(join(tmpdir(), "contentloop-login-"));
  try {
    return fn(home);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

const check = (json, name) => json.checks.find((c) => c.name === name);

test("doctor: no Apify CLI means not ready, with the install command", () =>
  withHome((home) => {
    const { code, out } = run(["doctor", "--json", "--offline"], { home, bin: join(home, "no-such-apify.mjs") });
    assert.equal(code, 1);
    const json = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    assert.equal(json.ready, false);
    assert.equal(check(json, "Apify CLI").ok, false);
    assert.match(check(json, "Apify CLI").note, /npm install -g apify-cli/);
    assert.equal(check(json, "Apify login").ok, false);
  }));

test("doctor: CLI installed but logged out means not ready, and says to run apify login", () =>
  withHome((home) => {
    const { code, out } = run(["doctor", "--offline"], { home });
    assert.equal(code, 1);
    assert.match(out, /OK {3}Apify CLI: apify-cli 1\.13\.0/);
    assert.match(out, /NEED Apify login: not logged in \(Error: You are not logged in/);
    assert.match(out, /3\. Log in: {2}apify login/);
    assert.match(out, /No key to copy, nothing to paste into a chat/);
  }));

test("doctor: logged in is ready, and the token is never printed", () =>
  withHome((home) => {
    for (const args of [["doctor", "--offline"], ["doctor", "--json", "--offline"]]) {
      const { code, out } = run(args, { home, mode: "logged-in" });
      assert.equal(code, 0, out);
      assert.ok(!out.includes(FAKE_TOKEN), "token leaked into output");
    }
    assert.match(run(["doctor", "--offline"], { home, mode: "logged-in" }).out, /OK {3}Apify login: logged in/);
  }));

test("the Apify CLI is called without APIFY_TOKEN, so only the apify login counts", () =>
  withHome((home) => {
    const { code, out } = run(["doctor", "--json", "--offline"], {
      home,
      mode: "leak-check",
      env: { APIFY_TOKEN: "apify_api_fromTheEnvironment000000000" },
    });
    // The fake CLI fails with "APIFY_TOKEN reached the Apify CLI" if the variable got through.
    const json = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    assert.equal(check(json, "Apify login").ok, true, out);
    assert.equal(code, 0);
  }));

test("check-setup.mjs still works as the old name for doctor", () =>
  withHome((home) => {
    const res = spawnSync(process.execPath, [join(ROOT, "scripts", "check-setup.mjs"), "--offline"], {
      encoding: "utf8",
      env: { ...process.env, CONTENTLOOP_HOME: home, CONTENTLOOP_APIFY_BIN: FAKE, FAKE_APIFY_MODE: "logged-in" },
    });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /Contentloop doctor/);
  }));

test("setup stops with clear steps when the CLI is missing or logged out", () =>
  withHome((home) => {
    let r = run(["setup", "--no-install"], { home, bin: join(home, "no-such-apify.mjs") });
    assert.equal(r.code, 1);
    assert.match(r.out, /The Apify CLI is missing/);
    assert.match(r.out, /setup: not ready: Apify CLI missing/);

    r = run(["setup", "--no-install", "--no-login"], { home });
    assert.equal(r.code, 1);
    assert.match(r.out, /Run this in your own terminal \(it opens your browser\)/);
    assert.match(r.out, /setup: not ready: Apify login missing/);
    assert.equal(existsSync(join(home, "profile.md")), false, "no profile before the login works");
  }));

test("init copies the profile templates and never overwrites a file", () =>
  withHome((home) => {
    writeFileSync(join(home, "profile.md"), "mine\n");
    const { code } = run(["init"], { home });
    assert.equal(code, 0);
    assert.equal(readFileSync(join(home, "profile.md"), "utf8"), "mine\n");
    const tpl = readdirSync(join(ROOT, "templates", "profile"));
    for (const f of tpl) assert.ok(existsSync(join(home, f)), f);
  }));

test("help and version work; an unknown command is a usage error", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  assert.equal(run(["version"]).out.trim(), pkg.version);
  assert.match(run(["help"]).out, /contentloop setup/);
  assert.equal(run(["nope"]).code, 2);
});

test("every manifest has the same version as package.json", () => {
  const v = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
  const read = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
  assert.equal(read(".claude-plugin/plugin.json").version, v);
  assert.equal(read(".codex-plugin/plugin.json").version, v);
  assert.equal(read("plugin.json").version, v);
  assert.equal(read("gemini-extension.json").version, v);
  const m = read(".claude-plugin/marketplace.json");
  assert.equal(m.metadata.version, v);
  assert.equal(m.plugins[0].version, v);
});
