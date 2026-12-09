#!/usr/bin/env node
// Contentloop command line. Node 20+, no dependencies. Never prints secrets.
//
//   contentloop setup [--agent claude|codex|gemini|other] [--no-install] [--no-login]
//                                   install the Apify CLI, run apify login, make the profile, add the plugin
//   contentloop doctor [--json] [--offline]
//                                   check Node, the Apify CLI and login, the profile and scan.json
//   contentloop init                copy the profile templates into the profile home (never overwrites)
//   contentloop scan [--dry-run] [--only <job>] [--config <file>]
//                                   run the research scan (same as scripts/scan.mjs)
//   contentloop version
//
// Exit codes: 0 ok / ready, 1 not ready or failed, 2 usage or setup problem.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { profileHome } from "./lib.mjs";
import { doctor, printDoctor } from "./doctor.mjs";
import { setup, initProfile } from "./setup.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const cmd = argv.shift() || "help";

// --name value, --name (true), or undefined.
function flag(name) {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return undefined;
  const next = argv[i + 1];
  return next && !next.startsWith("--") ? next : true;
}

const version = () => JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;

const HELP = `Contentloop ${version()}: an AI content team in one plugin.

  contentloop setup [--agent claude|codex|gemini|other]   install and log in (run this first)
  contentloop doctor [--json] [--offline]                 check that research can run
  contentloop init                                        make the private profile from the templates
  contentloop scan [--dry-run] [--only <job>]             run the research scan
  contentloop version

Research needs the Apify CLI and  apify login . Docs: https://github.com/khadinakbarlabs/contentloop`;

const commands = {
  async setup() {
    console.log(`Contentloop ${version()} setup\n`);
    try {
      await setup({ root: ROOT, flag });
      console.log("\nsetup: ready");
      return 0;
    } catch (e) {
      console.error(`\nsetup: ${e.message}`);
      return 1;
    }
  },
  async doctor() {
    const result = await doctor({ offline: !!flag("offline") });
    if (flag("json")) console.log(JSON.stringify(result, null, 2));
    else printDoctor(result);
    return result.ready ? 0 : 1;
  },
  async init() {
    initProfile(ROOT, profileHome(), console.log);
    return 0;
  },
  async scan() {
    const r = spawnSync(process.execPath, [join(ROOT, "scripts", "scan.mjs"), ...argv], { stdio: "inherit" });
    return r.status ?? 1;
  },
  async version() {
    console.log(version());
    return 0;
  },
  async help() {
    console.log(HELP);
    return 0;
  },
};

const handler = commands[cmd] || commands[cmd.replace(/^--/, "")];
if (!handler) {
  console.error(`Unknown command "${cmd}".\n\n${HELP}`);
  process.exit(2);
}
process.exit(await handler());
