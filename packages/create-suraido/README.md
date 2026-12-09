# create-suraido

```
npm create suraido@latest my-deck
npm create suraido@latest ./decks/2026-04 --name react-conf-talk --theme laser
```

Creates a slide project built on [suraido.js](../suraido.js). Pass what you have already decided; you
are asked for the rest. There are only ever two questions, and where there is no terminal to
ask on — piped, or in CI — the defaults are taken instead of hanging.

|                 |                                                                                 |
| --------------- | ------------------------------------------------------------------------------- |
| `directory`     | where to put it (default: `my-deck`)                                            |
| `--name`        | the package name (default: taken from the directory, lowercased and hyphenated) |
| `--theme`       | `olivia` `noel` `nine009` `botanical` `dolch` `laser` (default: `olivia`)       |
| `--no-examples` | leave out the worked decks in `examples/`                                       |

Three things come with the project.

**`AGENTS.md`** — tells a coding agent how suraido.js works: use `class`, do not wrap the classes
passed to `deck()`, how a slide redraws, styles are overridden from outside the
`@layer`, and so on.

**`examples/`** — the repository's working decks, copied in. `basic` is the smallest, `layouts`
shows every built-in shape, `interactive` covers state and animation, and `highlight` colours a
`<Code>` block with TanStack Highlight. AGENTS.md tells an agent to read the closest one before
writing a slide. They are npm workspaces, so the root `npm install` installs them too.
`--no-examples` leaves them out.

**`.agents/skills/rehearse/`** — a rehearsal skill. It opens every slide and measures it, to
find content **clipped by the fixed 1920x1080 canvas** (invisible, because the stage is
`overflow: hidden` and scaled down), contrast too low to read, and images that never loaded.
