import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// #12827: standalone version queries must work without loading the runtime.
test("only standalone version flags bypass the bundled CLI runtime", (t) => {
	const root = mkdtempSync(join(tmpdir(), "pi-launcher-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const bundle = join(root, "dist", "bundle");
	mkdirSync(bundle, { recursive: true });
	writeFileSync(join(root, "package.json"), JSON.stringify({ type: "module", version: "1.2.3-beta.4" }));
	const cli = join(bundle, "cli.js");
	copyFileSync(new URL("./coding-agent-launcher.mjs", import.meta.url), cli);
	function run(args, packageDir = "") {
		return execFileSync(process.execPath, [cli, ...args], {
			encoding: "utf8",
			env: { ...process.env, PI_PACKAGE_DIR: packageDir },
		});
	}
	for (const flag of ["--version", "-v"]) assert.equal(run([flag]), "1.2.3-beta.4\n");

	writeFileSync(join(bundle, "cli-runtime.js"), 'console.log("runtime");');
	for (const args of [[], ["--help"], ["--version", "--help"], ["update", "-v"]]) {
		assert.equal(run(args), "runtime\n");
	}
	assert.equal(run(["--version"], root), "runtime\n");
});
