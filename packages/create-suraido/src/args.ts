/** Flags that are a yes or no. Everything else takes the next argument as its value. */
const SWITCHES = new Set(["no-examples"]);

export type Args = {
  flags: Record<string, string | undefined>;
  positional: string[];
};

/**
 * Splits `--name value` from anything that is not a flag.
 *
 * A switch never consumes the word after it: `--no-examples deck` names the directory, and
 * taking that as the switch's value would leave the scaffolder with no name for it.
 */
export function parseArgs(argv: string[]): Args {
  const flags: Record<string, string | undefined> = {};
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg.startsWith("--")) {
      const name = arg.slice(2);
      flags[name] = SWITCHES.has(name) ? "true" : argv[++i];
    } else {
      positional.push(arg);
    }
  }

  return { flags, positional };
}
