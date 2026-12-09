import { existsSync } from "node:fs";
import { cp, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { basename, dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_THEME, type Theme } from "./themes.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKAGE = join(HERE, "..");
const TEMPLATE = join(PACKAGE, "template");

/** Build output and installed packages are not part of a project. */
const SKIP = new Set(["node_modules", "dist", ".vite", ".DS_Store"]);

const under = (path: string, dir: string) => path === dir || path.startsWith(dir + sep);

export type ScaffoldOptions = {
  target: string;
  name: string;
  theme: Theme;
  /** Copy the repository's worked decks into the project. Default true. */
  examples?: boolean;
};

/**
 * Writes a deck into `target`: the template, the examples that show what a slide looks like,
 * and a package.json naming the project. The caller owns the questions and the exit codes.
 */
export async function scaffold({
  target,
  name,
  theme,
  examples = true,
}: ScaffoldOptions): Promise<void> {
  // Examples are copied on their own, so --no-examples can leave the template copy behind.
  await cp(TEMPLATE, target, {
    recursive: true,
    filter: (src) => !SKIP.has(basename(src)) && !under(src, join(TEMPLATE, "examples")),
  });

  // npm reads a published .gitignore as .npmignore and drops the files, so the template
  // carries it as _gitignore and it is put back here.
  const dotless = join(target, "_gitignore");
  if (existsSync(dotless)) await rename(dotless, join(target, ".gitignore"));

  const pkgPath = join(target, "package.json");
  const pkg = JSON.parse(await readFile(pkgPath, "utf8")) as {
    name: string;
    dependencies?: Record<string, string>;
    workspaces?: string[];
  };
  pkg.name = name;

  // Only the name. Which release of the library to ask for is the template's own business —
  // writing this scaffolder's version there would tie the two together, and a version of one
  // that the other has never had is an install that fails on the first try.
  const range = pkg.dependencies?.["suraido.js"];
  if (!range) throw new Error("template/package.json does not name a suraido.js release");

  if (examples) pkg.workspaces = ["examples/*"];
  else delete pkg.workspaces;
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  if (theme !== DEFAULT_THEME) {
    const entry = join(target, "src", "index.tsx");
    const src = await readFile(entry, "utf8");
    await writeFile(entry, src.replace(`themes/${DEFAULT_THEME}.css`, `themes/${theme}.css`));
  }

  if (examples) {
    // In this repository the examples live beside the package, and reading them there is what
    // keeps a test or a local run from copying a stale pack. A published package has no
    // packages/suraido beside it; the copy inside template/ is the one npm shipped.
    const repo = join(PACKAGE, "..", "..");
    const source = existsSync(join(repo, "packages", "suraido", "package.json"))
      ? join(repo, "examples")
      : join(TEMPLATE, "examples");
    await copyExamples(source, join(target, "examples"), range);
  }
  await editAgents(join(target, "AGENTS.md"), examples);
}

/**
 * The examples are workspace packages in this repository, so they ask for `*`. A scaffolded
 * project is not a workspace with suraido.js in it: point them at the release the template
 * names, or npm resolves a newer major the deck was never tested against.
 */
async function copyExamples(source: string, target: string, range: string): Promise<void> {
  await cp(source, target, {
    recursive: true,
    filter: (src) => !SKIP.has(basename(src)),
  });

  for (const entry of await readdir(target, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const pkgPath = join(target, entry.name, "package.json");
    if (!existsSync(pkgPath)) continue;

    const pkg = JSON.parse(await readFile(pkgPath, "utf8")) as {
      dependencies?: Record<string, string>;
    };
    if (!pkg.dependencies?.["suraido.js"]) continue;

    pkg.dependencies["suraido.js"] = range;
    await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  }
}

/**
 * The guidance in AGENTS.md is only true when the examples are there. The markers are how the
 * template keeps both versions without a second copy of the file.
 */
async function editAgents(path: string, examples: boolean): Promise<void> {
  if (!existsSync(path)) return;

  const text = await readFile(path, "utf8");
  const next = (
    examples
      ? text.replace(/<!-- examples:(?:start|end) -->\n?/g, "")
      : text.replace(/<!-- examples:start -->[\s\S]*?<!-- examples:end -->\n?/g, "")
  ).replace(/\n{3,}/g, "\n\n");
  await writeFile(path, next);
}
