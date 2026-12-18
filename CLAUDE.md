# Fibre UI

The centre of a design system for Effect UI: themes as Schemas, tokens as CSS
variables, and (next) components for agent interfaces. `ROADMAP.md` lists what
is done and planned.

## Rules

1. **Check Effect UI first.** Before building any part, read the installed
   source in `node_modules/effect/src/ui` (the kit is in `ui/kit`) and
   `node_modules/effect/src/ai`, and the Fibre components that already exist.
   Reuse where one fits, follow its conventions where none does, and say in
   the step's summary what was checked.
2. **Never copy another library's code.** effectcn in particular has no
   licence. Write from the kit, its docs and Fibre's own conventions. Role
   names follow shadcn's CSS variable names: add roles, never rename one.
3. **Every theme is checked.** Themes go through the `Theme` Schema, and the
   starter themes keep 4.5:1 for text and 3:1 for the ring and status colours
   (`test/Theme.test.ts`).
4. **Small steps.** One piece at a time, each with tests, each explained.
5. **Work is not done until `bun run validate` passes.**

## Components

Every file in `ui/` is Fibre UI's: its own styled version of each Effect UI
kit component (button, input, dialog, menu…), written on `effect/ui/kit`, and
the blocks built from them. They import each other as `#ui/<name>` and `cn`
from `#lib/cn` (published as `@fibre/utils`). Nothing comes from another
registry. Each component has a doc page, `site/docs/<name>.ts`, which
`test/docs.test.ts` and `test/docs-options.test.ts` keep complete.

Adding a component: write `ui/<name>.ts`, add its title and description to
`scripts/registry-items.mjs`, run `bun run registry:build`, and test it in
`test/`. `test/registry.test.ts` fails until the registry matches the source.

## Layout

- `src/Run.ts` — an agent's run as a Schema value, and `apply`, which folds AG-UI events into it
- `src/Theme.ts` — the `Theme` Schema, `make`, `toCss`, `toTailwindCss`, and the starter themes
- `styles/tailwind.css` — published as `fibre-ui/tailwind.css`: the roles as Tailwind
  colours. Adding a role means adding its line here; `test/tailwind.test.ts` fails until then
- `ui/` — every component; `lib/cn.ts` — `cn`
- `public/r/` — the registry the shadcn CLI reads, written by `bun run registry:build`
- `scripts/` — `registry.mjs` and `registry-items.mjs` build the registry; `install-check.mjs` installs it into a new project
- `site/` — the showcase site: `bun run dev` serves it on port 5200, `bun run site:build` writes
  `dist-site/` with the registry's JSON at `r/`, and `.github/workflows/site.yml` puts it on GitHub Pages
  on every push to `main`, for a release tag, or when run by hand (so the registry follows `main`); `release.yml` publishes the tag's version to npm and makes its
  GitHub release. CodeQL was removed while the repository was private, and comes back from history (before 1332ae1).
  `index.html` is the home page (`home.ts`: live components from across the groups, the rich text editor, PDF viewer and icons,
  every group with six of its components from `groups.ts`, a live chat against a mock agent, the theme's colours, install steps);
  `components.html` the gallery. The docs are Markdown in `site/content/<slug>.md`, listed in order in
  `site/guides-nav.ts` and drawn by `site/guide.ts`; `guide-pages.ts` writes their HTML into `site/guides/`
  (generated, not committed), and Effect UI's Markdown plugin fails the build on syntax it doesn't read.
  Search: `site/search-index.ts` indexes the docs' Markdown with Pagefind (the pages draw in the browser,
  so their built HTML has no text), served at `pagefind/` by `vite.config.ts` in dev and the build;
  `site/docs-search.ts` turns results into `CommandPalette` rows.
  For AI assistants and crawlers, which don't run the pages' scripts, `site/llms.ts` writes `llms.txt`,
  `llms-full.txt`, `sitemap.xml` and a Markdown copy of each docs page and component (`<page>.md`), and puts
  each page's words in a `<noscript>`.
  A new file under `site/` needs a dev server restart before Tailwind
  sees its classes. A component page reads: the live preview, a playground (`site/playgrounds/<name>.ts`,
  built with `site/playground.ts`), examples (`site/examples/<name>/NN-slug.ts`, each shown with its own
  source), the API table (read from the source by `site/api-docs.ts`), then the guidelines from
  `site/docs/<name>.ts`, folded away. `design.html` shows the design system
- `test/` — mirrors `src/`; `components.test.ts` mounts the components with Effect UI's test host

## Commands

```bash
bun run registry:build
bun run validate   # lint, typecheck, then tests
bun run test:browser   # the built site in Chromium: axe scans, drag, focus (port 5201)
bun run install-check  # every component added to a new project, then type checked
bun run test:watch
bun run dev        # the dev page, port 5200
bun run build      # what npm publishes, into dist/
```

Never publish, push or tag without being asked.
