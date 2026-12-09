import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vite-plus/test";
import { scaffold } from "./scaffold.ts";

const targets: string[] = [];

async function target() {
  const root = await mkdtemp(join(tmpdir(), "suraido-scaffold-"));
  targets.push(root);
  return join(root, "deck");
}

const readJson = async (path: string | URL) => JSON.parse(await readFile(path, "utf8"));

afterEach(async () => {
  await Promise.all(targets.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

test("a new deck carries the examples and points them at its release", async () => {
  const dir = await target();
  await scaffold({ target: dir, name: "my-talk", theme: "olivia" });

  const pkg = await readJson(join(dir, "package.json"));
  expect(pkg.name).toBe("my-talk");
  expect(pkg.workspaces).toEqual(["examples/*"]);

  const names = await readdir(join(dir, "examples"));
  expect(names).toContain("basic");
  expect(names).toContain("highlight");

  const template = await readJson(new URL("../template/package.json", import.meta.url));
  const example = await readJson(join(dir, "examples", "basic", "package.json"));
  expect(example.dependencies["suraido.js"]).toBe(template.dependencies["suraido.js"]);

  const agents = await readFile(join(dir, "AGENTS.md"), "utf8");
  expect(agents).toContain("## Examples");
  expect(agents).toContain("examples/");
  expect(agents).not.toContain("<!-- examples:");
  expect(agents).not.toMatch(/\n{3,}/);
});

test("--no-examples leaves the decks and the guidance out", async () => {
  const dir = await target();
  await scaffold({ target: dir, name: "plain", theme: "noel", examples: false });

  await expect(stat(join(dir, "examples"))).rejects.toMatchObject({ code: "ENOENT" });

  const pkg = await readJson(join(dir, "package.json"));
  expect(pkg.workspaces).toBeUndefined();

  const agents = await readFile(join(dir, "AGENTS.md"), "utf8");
  expect(agents).not.toContain("## Examples");
  expect(agents).not.toContain("<!-- examples:");
  expect(agents).toContain("## Writing a slide");
  expect(agents).not.toMatch(/\n{3,}/);
});

test("the theme asked for is the one the deck imports", async () => {
  const dir = await target();
  await scaffold({ target: dir, name: "themed", theme: "laser" });

  const entry = await readFile(join(dir, "src", "index.tsx"), "utf8");
  expect(entry).toContain('import "suraido.js/themes/laser.css"');
});

test("the template asks for the release this repository has", async () => {
  const template = await readJson(new URL("../template/package.json", import.meta.url));
  const suraido = await readJson(new URL("../../suraido/package.json", import.meta.url));

  expect(template.dependencies["suraido.js"]).toBe(`^${suraido.version}`);
});
