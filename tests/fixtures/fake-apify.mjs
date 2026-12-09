#!/usr/bin/env node
// A stand-in for the Apify CLI in tests. FAKE_APIFY_MODE: logged-out (default) | logged-in | leak-check.
// It never talks to the network.
const mode = process.env.FAKE_APIFY_MODE || "logged-out";
const args = process.argv.slice(2).join(" ");
export const FAKE_TOKEN = "apify_api_FAKEtoken0123456789abcdef";

if (args === "--version") {
  console.log("apify-cli/1.13.0 (test) running on test");
  process.exit(0);
}
if (args === "auth token" || args === "info") {
  if (mode === "logged-out") {
    console.error("ERROR: failed to copy trust settings of system certificate-25291");
    console.error("Warning: You are using an old version of Apify CLI.");
    console.error('Error: You are not logged in. Run "apify login" first.');
    process.exit(1);
  }
  if (mode === "leak-check" && process.env.APIFY_TOKEN) {
    console.error("Error: APIFY_TOKEN reached the Apify CLI");
    process.exit(1);
  }
  console.log(args === "info" ? "username: test-user" : FAKE_TOKEN);
  process.exit(0);
}
console.error(`fake apify: unknown command "${args}"`);
process.exit(2);
