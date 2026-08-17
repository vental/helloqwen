import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appPath = join(__dirname, "..", "index.js");

/**
 * Runs `node index.js` and reports { code, stdout, error } without
 * throwing: a spawn failure (e.g. index.js does not exist yet) is
 * surfaced as `error` so the test fails on an assertion about the
 * missing behavior rather than crashing.
 */
function runApp() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [appPath]);
    let stdout = "";
    let error = null;
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", () => {}); // drain stderr so the pipe never blocks
    child.on("error", (err) => {
      error = err;
    });
    child.on("close", (code) => resolve({ code, stdout, error }));
  });
}

test("node index.js prints exactly \"Hello World\\n\" to stdout and exits 0", async () => {
  const { code, stdout, error } = await runApp();

  assert.strictEqual(
    error,
    null,
    `app could not be started (is index.js present and runnable?): ${
      error ? error.code || error.message : ""
    }`
  );
  assert.strictEqual(code, 0, `expected exit code 0, got ${code}`);
  assert.strictEqual(stdout, "Hello World\n", `unexpected stdout: ${JSON.stringify(stdout)}`);
});
