#!/usr/bin/env node
// Copied to dist/bundle/cli.js by build-coding-agent-bundle.mjs.
import { createRequire, enableCompileCache } from "node:module";

const require = createRequire(import.meta.url);
const versionOnly = process.argv.length === 3 && (process.argv[2] === "--version" || process.argv[2] === "-v");
// Let the runtime resolve custom package directories and parse combinations of flags.
if (versionOnly && !process.env.PI_PACKAGE_DIR) {
	// Read the installed manifest directly so importing config doesn't pull in the runtime.
	console.log(require("../../package.json").version || "0.0.0");
} else {
	enableCompileCache();
	require("./cli-runtime.js");
}
