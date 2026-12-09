import { expect, test } from "vite-plus/test";
import { parseArgs } from "./args.ts";

test("a switch does not eat the directory after it", () => {
  expect(parseArgs(["--no-examples", "deck"])).toEqual({
    flags: { "no-examples": "true" },
    positional: ["deck"],
  });
});

test("a flag that takes a value keeps it apart from the directory", () => {
  expect(parseArgs(["--theme", "laser", "deck", "--name", "talk"])).toEqual({
    flags: { theme: "laser", name: "talk" },
    positional: ["deck"],
  });
});
