#!/usr/bin/env node
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "./args.ts";
import { scaffold } from "./scaffold.ts";
import { DEFAULT_DIR, DEFAULT_THEME, THEMES, type Theme } from "./themes.ts";

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(`
  create-suraido — start a deck

    npm create suraido@latest [directory] [--name <name>] [--theme <theme>] [--no-examples]

  directory      where to put it (default: ${DEFAULT_DIR})
  --name         the package name (default: taken from the directory)
  --theme        ${THEMES.join(", ")} (default: ${DEFAULT_THEME})
  --no-examples  leave out the worked decks in examples/

  Anything you leave out is asked for, unless there is no terminal to ask on.
`);
  process.exit(0);
}

const { flags, positional } = parseArgs(args);

let rl: ReturnType<typeof createInterface> | undefined;

/**
 * Asks, but only when someone is there to answer. Piped or in CI stdin is not a TTY, so the
 * default is taken rather than hanging on a prompt nobody will see.
 *
 * One interface serves every question; reopening one over process.stdin does not survive the
 * close. Ctrl+C and Ctrl+D reject, and leaving that unhandled prints a stack trace at someone
 * who only meant to back out.
 */
async function ask(question: string, fallback: string): Promise<string> {
  if (!process.stdin.isTTY) return fallback;
  rl ??= createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(`  ${question} (${fallback}) `);
    return answer.trim() || fallback;
  } catch {
    console.log("\n  Cancelled.");
    process.exit(130);
  }
}

const dirInput = positional[0] ?? (await ask("Where should it go?", DEFAULT_DIR));
const target = resolve(dirInput);
const dir = basename(target);

if (existsSync(target) && (await readdir(target)).length > 0) {
  console.error(`${target} is not empty. Pick another directory.`);
  process.exit(1);
}

const isTheme = (value: string): value is Theme => (THEMES as readonly string[]).includes(value);

const theme = flags.theme ?? (await ask(`Theme? ${THEMES.join(" / ")}`, DEFAULT_THEME));
if (!isTheme(theme)) {
  console.error(`No theme called "${theme}". Pick one of: ${THEMES.join(", ")}`);
  process.exit(1);
}

/** npm names are lowercase and have no spaces, but directories are not. */
function toPackageName(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[._-]+/, "")
      .replace(/-+$/, "") || "deck"
  );
}

const name = toPackageName(flags.name ?? dir);
const examples = flags["no-examples"] !== "true";

await scaffold({ target, name, theme, examples });

// Close the prompt and let go of stdin: a resumed TTY handle keeps the loop alive, and a
// scaffolder that will not exit is worse than one that never asked. Only a TTY opened an
// interface, and only a TTY stdin is a socket — a redirected one has no unref at all.
if (rl) {
  rl.close();
  process.stdin.unref?.();
}

const cdArg = /[^\w.@/-]/.test(dir) ? JSON.stringify(dir) : dir;

console.log(`
  Created ${name} in ${dir}/ with the ${theme} theme${examples ? " and the examples" : ""}

    cd ${cdArg}
    npm install
    npm run dev
`);
