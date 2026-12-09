# create-suraido

## Summary

The scaffolder publishes `template/` and, at pack time, a copy of `examples/`. A change to
either is not proven until a newly scaffolded project installs and builds from the packed
artifact, not from this workspace.

## Details

- `packages/create-suraido/template/package.json` names the suraido.js release a new deck asks
  for. That range must contain every API the template imports. Bump the library before the
  scaffolder that uses it.
- `prepack` runs `scripts/sync-examples.mjs`, which copies the repository's `examples/` into
  `template/examples/`. The directory is gitignored and is never edited by hand.
- `scaffold()` rewrites each copied example's `suraido.js` range to the template's range. The
  examples are workspace packages here (`"*"`) and must not resolve a newer major elsewhere.
- With examples, the generated project declares `"workspaces": ["examples/*"]` so one install
  covers them. `--no-examples` removes the directory, the workspaces entry, and the matching
  AGENTS.md section together.
- `vp check` resolves suraido.js through `packages/suraido/dist`, so pack that package first.
  CI does this; a local run that has not packed checks stale types.

## Common mistakes

- Using a new API in the template while its dependency range names the previous release. The
  build passes here because the workspace links the local package; a scaffolded project gets
  the published one, where the option is ignored.
- Editing `template/examples/`. Prepack deletes and recreates it from `examples/`.
- Installing a generated project before the suraido.js release its template names exists.
  Publish the library first, then the scaffolder.

## Related

- `packages/create-suraido/src/scaffold.ts`
- `packages/create-suraido/scripts/sync-examples.mjs`
- `packages/create-suraido/template/package.json`
- issues: #10, #12

---

promote: none
promoted: no
