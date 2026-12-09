#!/usr/bin/env node
// Old entry point, kept so existing docs and timers still work: same as `contentloop doctor`.
// Usage: node scripts/check-setup.mjs [--json] [--offline]
import { doctor, printDoctor } from "./doctor.mjs";

const args = process.argv.slice(2);
const result = await doctor({ offline: args.includes("--offline") });
if (args.includes("--json")) console.log(JSON.stringify(result, null, 2));
else printDoctor(result);
process.exit(result.ready ? 0 : 1);
