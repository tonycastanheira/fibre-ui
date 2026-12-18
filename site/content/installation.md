---
description: Add Fibre UI's theme, its Tailwind tokens and its component registry to an Effect UI project.
---

# Installation

Fibre UI comes in two parts. The `fibre-ui` package holds the themes, `Run` and the Tailwind stylesheet. The components are not in the package: the shadcn CLI copies each one into your project as source, from Fibre UI's registry.

> **Note.** Fibre UI is early, and nothing is published yet. The `fibre-ui` package isn't on npm and no release is tagged, so the addresses on this page are where releases will be served. To see the steps work today, run `bun run install-check` in a checkout: it packs the checkout as npm would, serves the registry from `public/r/` on a local port, adds every component to a new project and type checks it.

## What you need

- **Effect**, as a peer dependency: `effect` `~4.2.1`. Effect UI is part of it, as `effect/ui`, `effect/ui/html` and `effect/ui/kit`. Effect UI's APIs are still marked unstable, so Fibre UI follows one minor of `effect` at a time.
- **Tailwind CSS 4**, an optional peer dependency. The components are styled with Tailwind classes, so you need it for them. A theme on its own, written with `Theme.toCss`, is plain CSS and works without it.
- **TypeScript.** The components are `.ts` files.

```bash
bun add effect@~4.2.1 fibre-ui tailwindcss
```

## The stylesheet

Import Tailwind, then Fibre UI's tokens, then your themes:

```css app.css
@import "tailwindcss";
@import "fibre-ui/tailwind.css";
@import "./themes.css";
```

`fibre-ui/tailwind.css` names every colour role as a Tailwind colour, with the radii, the shadows, the motion and a `dark:` variant. It also sets a few defaults every component relies on, such as the focus outline in the ring colour and no motion for people who ask for reduced motion.

`themes.css` holds the values, and `Theme.toCss` writes it. A short script is enough:

```ts scripts/themes.ts
import { writeFileSync } from "node:fs"
import { Theme } from "fibre-ui"

writeFileSync(
  "themes.css",
  [Theme.toCss({ theme: Theme.fibre, isDefault: true }), Theme.toCss({ theme: Theme.effect })].join("\n")
)
```

```bash
bun scripts/themes.ts
```

Run it again whenever a theme changes. If your themes add custom tokens, add the output of `Theme.toTailwindCss({ themes })` to the same file, so Tailwind has a class for each. [Themes](themes.html) covers making your own.

## Light, dark and which theme

`Theme.toCss` writes one block for light and one for dark, keyed on two things on the root element:

- `data-theme="<name>"` picks a theme, such as `<html data-theme="effect">`. The theme written with `isDefault: true` also applies when no `data-theme` is set.
- the `dark` class turns on dark mode. Tailwind's `dark:` variant, from `fibre-ui/tailwind.css`, follows the same class.

Fibre UI doesn't follow the system setting by itself. To do that, set the class from the browser's preference:

```ts
const dark = window.matchMedia("(prefers-color-scheme: dark)").matches
document.documentElement.classList.toggle("dark", dark)
```

## The registry

The shadcn CLI reads `components.json` at your project's root. Name Fibre UI's registry there, and tell the CLI where components and `cn` go:

```json components.json
{
  "style": "base-nova",
  "tailwind": { "css": "app.css", "baseColor": "neutral" },
  "aliases": { "components": "#ui", "ui": "#ui", "lib": "#lib", "utils": "#lib/cn" },
  "registries": {
    "@fibre": "https://tonycastanheira.github.io/fibre-ui/r/{name}.json"
  }
}
```

This is the file the install check writes. `tailwind.css` names your stylesheet.

Then add a component by name:

```bash
bunx shadcn@latest add @fibre/dialog
```

The CLI writes `ui/dialog.ts`, and also the Fibre components it imports, here `ui/icon.ts` and `lib/cn.ts`. It installs the npm packages they import, such as `lucide` for icons and `tailwind-merge` for `cn`.

A few components need more. The agent pieces, such as `tool-call` and `approval-request`, import `fibre-ui` for `Run`. `rich-text-editor` brings Tiptap, `pdf-viewer` brings `pdfjs-dist` and `video-player` brings `hls.js`. The CLI adds these for you.

### Staying on one release

The address above will follow the latest release. To stay on one, name its tag instead, such as:

```text
https://raw.githubusercontent.com/tonycastanheira/fibre-ui/v0.1.0/public/r/{name}.json
```

A component then changes only when you move the tag. Either way, a component you have added is your code from then on: a new release changes nothing in your project until you add it again.

## The imports a project needs

The components import each other as `#ui/<name>` and `cn` as `#lib/cn`. These are Node subpath imports, so your `package.json` maps them to the folders the CLI writes to:

```json package.json
{
  "type": "module",
  "imports": {
    "#ui/*": "./ui/*.ts",
    "#lib/*": "./lib/*.ts"
  }
}
```

No `paths` in `tsconfig.json` are needed. The install check type checks a new project with these compiler options, which are a good place to start:

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true
  }
}
```

Your own code imports components the same way:

```ts
import { Button } from "#ui/button"
import { cn } from "#lib/cn"
```

## Next

[Your first app](first-app.html) puts a button, a field and a dialog on a themed page.
