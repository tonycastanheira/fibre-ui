# Fibre UI

The centre of a design system for Effect UI: themes as Schemas, tokens as CSS
variables, and (next) components for agent interfaces. `ROADMAP.md` lists what
is done and planned.

## Rules

1. **Check Effect UI and effectcn first.** Before building any part, read the
   installed source in `node_modules/effect/src/ui` (the kit is in `ui/kit`)
   and `node_modules/effect/src/ai`, and what effectcn already ships. Reuse
   where one fits, follow its conventions where none does, and say in the
   step's summary what was checked.
2. **Stay compatible with effectcn.** Role names are effectcn's CSS variable
   names. Add roles; never rename one.
3. **Every theme is checked.** Themes go through the `Theme` Schema, and the
   starter themes keep 4.5:1 for text and 3:1 for the ring and status colours
   (`test/Theme.test.ts`).
4. **Small steps.** One piece at a time, each with tests, each explained.
5. **Work is not done until `bun run validate` passes.**

## Components

Fibre UI leans on effectcn for the basics and builds what effectcn lacks.
effectcn has **no licence file**, so its code is never copied or committed
here: `bun run effectcn` installs it into `ui/` and `lib/` with the shadcn CLI,
and `ui/.gitignore` (written by that script) keeps it out of the repo. Our own
components sit beside it in `ui/`, import effectcn's as `#ui/<name>`, and must
not share a name with one of effectcn's (the script refuses).

Adding a component: write `ui/<name>.ts`, add its title and description to
`scripts/registry-items.mjs`, run `bun run registry:build`, and test it in
`test/`. `test/registry.test.ts` fails until the registry matches the source.

## Layout

- `src/Run.ts` — an agent's run as a Schema value, and `apply`, which folds AG-UI events into it
- `src/Theme.ts` — the `Theme` Schema, `make`, `toCss`, `toTailwindCss`, and the starter themes
- `styles/tailwind.css` — published as `fibre-ui/tailwind.css`: the roles as Tailwind
  colours. Adding a role means adding its line here; `test/tailwind.test.ts` fails until then
- `ui/` — Fibre UI's components (committed) beside effectcn's (ignored)
- `public/r/` — the registry the shadcn CLI reads, written by `bun run registry:build`
- `scripts/` — `effectcn.mjs` installs effectcn; `registry.mjs` and `registry-items.mjs` build the registry
- `site/` — the showcase site: `bun run dev` serves it on port 5200, `bun run site:build` writes
  `dist-site/`, and `.github/workflows/site.yml` puts it on GitHub Pages with the registry's JSON at `r/`.
  `index.html` is the home page (a live chat against a mock agent, the theme's colours, install steps);
  `components.html` the gallery. A new file under `site/` needs a dev server restart before Tailwind
  sees its classes. `site/app.css` names `ui/*.ts` with `@source`, since Tailwind skips git-ignored files
- `test/` — mirrors `src/`; `components.test.ts` mounts the components with Effect UI's test host

## Commands

```bash
bun run effectcn   # install effectcn's components (needed once, and in CI)
bun run registry:build
bun run validate   # lint, typecheck, then tests
bun run test:browser   # the built site in Chromium: axe scans, drag, focus (port 5201)
bun run install-check  # every component added to a new project, then type checked
bun run test:watch
bun run dev        # the dev page, port 5200
bun run build      # what npm publishes, into dist/
```

Never publish, push or tag without being asked.
