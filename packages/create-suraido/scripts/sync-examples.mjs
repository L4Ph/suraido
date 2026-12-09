#!/usr/bin/env node
import { cp, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A published create-suraido carries the examples inside template/, so npm includes them and
 * the scaffolder has one place to copy from. Copying at prepack rather than committing a
 * second set is what keeps them from drifting away from examples/.
 */

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(packageRoot, "..", "..", "examples");
const to = join(packageRoot, "template", "examples");

const SKIP = new Set(["node_modules", "dist", ".vite", ".DS_Store"]);

await rm(to, { recursive: true, force: true });
await cp(from, to, {
  recursive: true,
  filter: (src) => !SKIP.has(basename(src)),
});
