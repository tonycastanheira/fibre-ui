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

## Layout

- `src/Theme.ts` — the `Theme` Schema, `make`, `toCss`, `toTailwindCss`, and the starter themes
- `styles/tailwind.css` — published as `fibre-ui/tailwind.css`: the roles as Tailwind
  colours. Adding a role means adding its line here; `test/tailwind.test.ts` fails until then
- `test/` — mirrors `src/`

## Commands

```bash
bun run validate   # typecheck, then tests
bun run test:watch
bun run build      # what npm publishes, into dist/
```

Never publish, push or tag without being asked.
