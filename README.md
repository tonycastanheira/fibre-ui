# Fibre UI

[![Effect 4.2](https://img.shields.io/badge/effect-~4.2.1-000)](https://effect.website)
[![Tailwind CSS 4](https://img.shields.io/badge/tailwind%20css-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Status: early](https://img.shields.io/badge/status-early%20%C2%B7%200.x-f59e0b)](ROADMAP.md)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-22c55e)](LICENSE)

The design system for [Effect UI](https://effect.website) apps. A theme as a
Schema, its tokens as CSS variables, and more than 160 components you add to
your project as source.

<a href="https://buymeacoffee.com/tonycast"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=%E2%98%95&slug=tonycast&button_colour=FFDD00&font_colour=000000&font_family=Inter&outline_colour=000000&coffee_colour=ffffff" alt="Buy me a coffee" height="28"></a>

**Fibre UI is free, MIT licensed and built in spare evenings.** If it saves you
time, [a coffee](https://buymeacoffee.com/tonycast) keeps it going. ☕

**[Docs](https://tonycastanheira.github.io/fibre-ui/guides/index.html)** ·
**[Components](https://tonycastanheira.github.io/fibre-ui/components.html)** ·
**[Design](https://tonycastanheira.github.io/fibre-ui/design.html)** ·
**[Icons](https://tonycastanheira.github.io/fibre-ui/icons.html)** ·
**[llms.txt](https://tonycastanheira.github.io/fibre-ui/llms.txt)**

Using an AI assistant? Point it at
[`llms.txt`](https://tonycastanheira.github.io/fibre-ui/llms.txt), or
[`llms-full.txt`](https://tonycastanheira.github.io/fibre-ui/llms-full.txt) for
every docs page and component in one file. Every docs page and component also
has a Markdown copy beside it: add `.md` in place of `.html`.

> **Status: early.** Fibre UI is at 0.x. Effect UI
> is itself marked experimental, so these APIs will change with it. This is a
> community project and is not affiliated with Effectful Technologies.

## What it does

- **Themes you can check.** `Theme.make` checks every colour role, radius and
  token when the theme is made, and `Theme.toCss` writes it out as CSS
  variables. Start from Fibre's theme and change only what differs.
- **Contrast, measured.** `Theme.audit` measures every pair a component relies
  on, in light and dark. Put it in a test and a colour that breaks 4.5:1 for
  text, or 3:1 for rings, status and charts, fails the build.
- **Tokens for Tailwind CSS.** `fibre-ui/tailwind.css` names every role as a
  Tailwind colour: `bg-brand` and `text-muted-foreground` follow whichever
  theme the page picks, with density and motion from the theme too.
- **Every kit control, styled.** Button, field, select, dialog, menu, date
  picker and the rest of `effect/ui/kit`. The kit gives the behaviour, the
  keyboard and the ARIA; Fibre gives the look.
- **Agent interfaces.** `Run` folds AG-UI events from `effect/ai` into one
  value, and the agent components draw it: a streaming conversation, tool
  calls, approvals, reasoning, plans and sources.
- **A whole product.** Data display and charts that also read as tables,
  navigation, app shells, settings, billing, landing pages and error pages.
- **Code you own.** The shadcn CLI copies each component into your project.
  From then on it's yours to change.

## Install

Fibre UI needs `effect` 4.2 and, for the components, Tailwind CSS 4.

```css
@import "tailwindcss";
@import "fibre-ui/tailwind.css";
@import "./themes.css"; /* what Theme.toCss writes */
```

Name the registry in your `components.json`:

```json
{
  "registries": {
    "@fibre": "https://tonycastanheira.github.io/fibre-ui/r/{name}.json"
  }
}
```

Then add a component. The Fibre components it builds on come with it:

```bash
bunx shadcn@latest add @fibre/button @fibre/dialog
```

That address follows the latest release. To stay on one release, name its tag
instead, such as
`https://raw.githubusercontent.com/tonycastanheira/fibre-ui/v0.1.0/public/r/{name}.json`.
[Installation](https://tonycastanheira.github.io/fibre-ui/guides/installation.html)
has every step.

## A theme of your own

Start from a theme that is close, change what differs, and add the tokens only
your product needs:

```ts
import { Theme } from "fibre-ui"

export const acme = Theme.make({
  name: "acme",
  from: Theme.fibre,
  light: { brand: "#7c3aed", ring: "#7c3aed" },
  dark: { brand: "#a78bfa", ring: "#a78bfa" },
  shape: { radius: "6px" },
  custom: { "highlight": { light: "#7c3aed", dark: "#a78bfa" } }
})

const css = Theme.toCss({ theme: acme, isDefault: true })
```

A missing role, an empty colour, a misspelt role or a token name that can't be
a CSS variable fails when the theme is made. The page picks a theme with
`data-theme="acme"` on the root element and dark mode with the `dark` class.

Check it in a test, so a colour change that breaks contrast fails the build:

```ts
expect(Theme.audit(acme).filter((check) => !check.passes)).toEqual([])
```

[Themes](https://tonycastanheira.github.io/fibre-ui/guides/themes.html) covers
the roles, density, motion and the agent-state and chart colours.

## An agent's run

`Run` holds a run as one value: messages and reasoning as they stream, tool
calls and their results, the step under way, and whether the run is working,
waiting for you, done or failed. `Run.apply` folds each AG-UI event from
`effect/ai` into it, so a component keeps a `Run` in its model:

```ts
import { Run } from "fibre-ui"

// In `update`, for each event from the server:
const next = Run.apply(model.run, event)
```

The agent components draw it. [Build a chat](https://tonycastanheira.github.io/fibre-ui/guides/chat.html)
puts them together.

## How it is put together

| Import | What it is |
| :-- | :-- |
| `fibre-ui` | `Theme`: make, check and write out themes. `Run`: an agent's run, folded from AG-UI events. `Bridge`: the server's half of a tool approval, for `effect/ai`. Depends only on `effect`. |
| `fibre-ui/tailwind.css` | The roles as Tailwind colours, the radii, shadows, density and motion, and the base defaults every component relies on. |
| `@fibre/<name>` | A component, added as source by the shadcn CLI into your project's `ui/`, written on `effect/ui/kit`. |

The components, by area. Each has a page with a live preview, a playground,
examples, its API and its keyboard:

| Area | For example |
| :-- | :-- |
| Forms and editing | `field`, `select`, `combobox`, `date-picker`, `tag-input`, `inline-edit`, `color-picker` |
| Data display | `data-table`, `stat-card`, `description-list`, `json-viewer`, `diff-viewer`, `log-viewer` |
| Charts | `chart`, `area-chart`, `donut-chart`, `funnel-chart`, `heatmap`, `gauge`, `sparkline` |
| Navigation | `sidebar`, `command-palette`, `tree-view`, `breadcrumb`, `pagination`, `table-of-contents` |
| Overlays and menus | `dialog`, `drawer`, `popover`, `menu`, `context-menu`, `tooltip` |
| Layout and feedback | `app-shell`, `resizable-panels`, `banner`, `toast`, `empty`, `progress-ring` |
| Page blocks | `hero`, `feature-grid`, `pricing-table`, `testimonials`, `faq`, `cta-band` |
| App blocks | `sign-in-form`, `settings-section`, `members-list`, `notification-settings`, `billing` |
| Agent apps | `message-list`, `chat-composer`, `tool-call`, `approval-request`, `reasoning`, `plan`, `sources` |

See them all in the [gallery](https://tonycastanheira.github.io/fibre-ui/components.html).

## Coming from shadcn

The roles use shadcn's CSS variable names (`--background`, `--primary`,
`--muted-foreground`, `--radius`, …), so most components written for a
shadcn-style theme take a Fibre UI theme as it is, `--card-foreground` and
`--popover-foreground` included. shadcn's `--sidebar-…` variables have no role
here: a sidebar is drawn with `--card`.
`Theme.effect` is plain black on white, for a project that wants a neutral
start. [Coming from shadcn](https://tonycastanheira.github.io/fibre-ui/guides/coming-from-shadcn.html)
lists every role.

## Development

```bash
bun install
bun run dev            # the site and docs, http://localhost:5200
bun run validate       # lint, typecheck, then tests
bun run test:browser   # the built site in Chromium: axe scans, drag, focus
bun run registry:build # after changing a component
bun run install-check  # every component added to a new project, then type checked
```

The site in `site/` is the home page, the gallery and the docs. Each docs page
is a Markdown file in `site/content`, compiled by Effect UI's own Markdown
plugin; `site/guides-nav.ts` lists them in order.

## Roadmap

[ROADMAP.md](ROADMAP.md) lists what is done and what is planned.

## Versions

Fibre UI is at 0.x. Until 1.0, a minor release (0.1 → 0.2) can break what
you built on the last one, and [the changelog](CHANGELOG.md) says how to move
over; a patch release never does. Effect UI's APIs are still marked unstable,
so Fibre UI follows one minor of `effect` at a time (`~4.2.1` today), and a new
minor of `effect` is always a minor release here.

The registry on the site is the latest release's. A component you add is your
code from then on: a new release changes nothing in your project until you add
the component again.

## Contributing

Issues and pull requests are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).
Report a security problem privately, as [SECURITY.md](SECURITY.md) says, not in
an issue.

## Support

Fibre UI is built in spare evenings, one component at a time. If it saved you
an afternoon, or you'd just like to see it reach 1.0 sooner, you can
[☕ buy me a coffee](https://buymeacoffee.com/tonycast). Every cup turns into
more code, and is hugely appreciated.

<a href="https://buymeacoffee.com/tonycast"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=%E2%98%95&slug=tonycast&button_colour=FFDD00&font_colour=000000&font_family=Inter&outline_colour=000000&coffee_colour=ffffff" alt="Buy me a coffee" height="44"></a>

## Licence

MIT. The components build on the Effect UI kit, part of
[Effect](https://github.com/Effect-TS/effect), also MIT. Icons are
[Lucide](https://lucide.dev)'s, ISC licensed, installed from its own package.
