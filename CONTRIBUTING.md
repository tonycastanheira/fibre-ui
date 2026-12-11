# Contributing to Fibre UI

Thank you for helping. Issues, ideas and pull requests are all welcome.

## Before you start

- **A bug:** open an issue with what you did, what you expected and what
  happened. A component's name and a few lines of code that show it help most.
- **A new component:** open an issue first. Fibre UI only builds what
  effectcn doesn't have, from the Effect UI kit where the kit has a part, so
  it's worth agreeing on the gap before writing it.
- **A security problem:** don't open an issue. See [SECURITY.md](SECURITY.md).

## Set up

You need [Bun](https://bun.sh) 1.4.2 or newer.

```bash
bun install
bun run effectcn   # effectcn's components, which Fibre UI's build on
bun run dev        # the site, at http://localhost:5200
```

effectcn has no licence file, so its components are fetched from its registry
and never committed: `ui/.gitignore` lists them.

## Checks

`bun run validate` runs the linter, the type checker and the tests. CI runs it
on every pull request, along with:

- `bun run registry:build`, whose output in `public/r/` must be committed;
- `bun run test:browser`, the site in a real browser: dragging, focus and an
  accessibility scan of every page. Run `bunx playwright install chromium` once
  first.
- `bun run install-check`, which adds every component to a new project with
  the shadcn CLI and type checks the result.

## What a component needs

- **Built on the kit.** Read `effect/ui/kit` and effectcn first; reuse or
  follow what's there.
- **Keyboard and screen reader.** Every control works from the keyboard, has
  a name, and says what changed when that matters. Motion stops when reduced
  motion is asked for.
- **Theme tokens only.** Colours, radius, spacing and motion come from the
  theme's CSS variables, never a fixed value.
- **A test** in `test/`, and a demo on the components page.
- **A registry entry**: a title and description in `scripts/registry-items.mjs`,
  then `bun run registry:build`.
- **A changelog line** under "Unreleased" in [CHANGELOG.md](CHANGELOG.md).

## Style

Write the way the code around it is written: object arguments for anything
with more than one parameter, array methods over loops, and comments that say
why. Documentation and messages use plain words; name the thing a person sees.

## Releasing

For maintainers: rename "Unreleased" in the changelog to the version, set the
same version in `package.json`, commit, and push a tag such as `v0.1.0`. The
Release workflow publishes to npm and creates the GitHub release; the Site
workflow publishes the site and its registry.

## Conduct

Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md).
