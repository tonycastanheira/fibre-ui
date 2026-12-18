---
description: One stylesheet names every role, radius and shadow for Tailwind CSS 4, so the same classes follow whichever theme the page picks.
---

# Tailwind CSS

`fibre-ui/tailwind.css` is a stylesheet for Tailwind CSS 4. It names every colour role as a Tailwind colour, maps the radii, shadows, fonts, spacing and motion to the theme's variables, adds a `dark:` variant for the `dark` class, and sets a few base defaults every component relies on. It holds no colours of its own: the values come from the CSS that [`Theme.toCss`](themes.html) writes.

## Set it up

Import Tailwind, then Fibre's stylesheet, then your themes:

```css
@import "tailwindcss";
@import "fibre-ui/tailwind.css";
@import "./themes.css";
```

`themes.css` is what `Theme.toCss` writes. A small script run before the build is enough:

```ts
import { writeFileSync } from "node:fs"
import { Theme } from "fibre-ui"
import { acme } from "./theme.ts"

writeFileSync("src/themes.css", [
  Theme.toCss({ theme: Theme.fibre, isDefault: true }),
  Theme.toCss({ theme: acme }),
  Theme.toTailwindCss({ themes: [Theme.fibre, acme] })
].join("\n"))
```

The last line names your custom tokens, as Custom tokens below explains; it writes nothing if your themes have none. Components added with the shadcn CLI are source files in your project, so Tailwind finds their classes on its own. If they live outside the folders Tailwind scans, add an `@source` line for them.

## Colours

Every role is a colour, under its kebab-case name. Use it with any colour utility: `bg-`, `text-`, `border-`, `ring-`, `fill-` and the rest.

| Group | Names |
| --- | --- |
| Surfaces | `background`, `card`, `popover`, `muted`, `accent`, `secondary` |
| Text and lines | `foreground`, `card-foreground`, `popover-foreground`, `muted-foreground`, `accent-foreground`, `secondary-foreground`, `border`, `input`, `ring` |
| Action and brand | `primary`, `primary-foreground`, `brand`, `brand-foreground`, `brand-soft`, `brand-soft-foreground`, `brand-wash`, `destructive`, `destructive-foreground` |
| Status | `success`, `warning` |
| Agent states | `agent-working`, `agent-waiting`, `agent-done`, `agent-failed`, each with a `-wash`, such as `agent-done-wash` |
| Charts | `chart-1` to `chart-5` |

So `bg-brand text-brand-foreground`, `text-muted-foreground`, `border-input` and `bg-agent-waiting-wash` all follow the theme. Opacity works as usual: `bg-brand/10`.

`shadowColor` is not a Tailwind colour. It is only what the shadows are mixed from.

## Radii and shadows

| Class | Value |
| --- | --- |
| `rounded-xs` | The theme's radius less 4px |
| `rounded-sm` | The radius less 2px |
| `rounded-md` | The radius |
| `rounded-lg` | The radius plus 4px |
| `shadow-sm` | A faint shadow, for raised controls such as buttons, inputs and cards |
| `shadow-float` | A deeper one, for anything above the page: menus, popovers, dialogs |

Other sizes, such as `rounded-xl`, keep Tailwind's own values.

## Fonts, spacing and motion

- `font-sans` and `font-mono` are the theme's `fontSans` and `fontMono`.
- Every spacing class works out from the theme's `--spacing`: `h-8` is 8 times it. See [Density and motion](density-and-motion.html).
- A transition with no duration class, such as `transition-colors`, takes the theme's `--duration-fast` and its curve. `ease-standard` names the curve, and `duration-(--duration-slow)` the slow duration.
- `animate-shimmer` and `animate-indeterminate` are the loops behind loading text and an indeterminate progress bar.

## Dark mode

The `dark:` variant applies inside an element with the `dark` class. Put the class on the root element, the same one that carries `data-theme`:

```ts
document.documentElement.classList.toggle("dark", matchMedia("(prefers-color-scheme: dark)").matches)
```

You rarely need `dark:` for colour: a role already has a light and a dark value, so `bg-card` changes by itself. Use it for what the theme doesn't cover, such as a picture that needs a different border in the dark.

## Base defaults

The stylesheet also sets, in Tailwind's base layer:

- **Colours.** The page takes `background` and `foreground`, and every border is `border` unless a class says otherwise.
- **Tabular figures** in tables, `time`, `kbd`, meters, progress bars and number fields, so digits line up in columns.
- **Monospace** for `code`, `kbd`, `samp` and `pre`, in the theme's `fontMono`.
- **A focus outline**: 2 pixels in the `ring` colour, 2 pixels clear of the element, on `:focus-visible` only, so a mouse click doesn't draw it. In Windows high contrast it takes the system's highlight colour.
- **Balanced headings.** `h1` to `h4` balance their lines, and paragraphs, list items and quotes avoid a lone last word.
- **Links in running text**, a link with no class, take the text colour with a thin underline set clear of the letters.
- **Reduced motion.** For people who ask for it, every animation and transition finishes at once, a looping animation runs once and stops, and smooth scrolling is turned off.
- A disabled control shows the not-allowed cursor, selected text takes a tint of `brand`, and Lucide icons drawn by `@fibre/icon` get a stroke of 1.75 through `--icon-stroke` (see [Icons](icons.html)).

They sit in Tailwind's base layer, and most are wrapped in `:where()`, so any class you put on an element wins over them. The reduced-motion rule is the exception: it uses `!important`, so a class with its own duration can't bring motion back.

## Custom tokens

The roles are named once, in `fibre-ui/tailwind.css`. A token you add in a theme's `custom` needs naming too. `Theme.toTailwindCss` writes the `@theme` block for it:

```ts
const acme = Theme.make({
  name: "acme",
  from: Theme.fibre,
  custom: { "highlight": { light: "#7c3aed", dark: "#a78bfa" } }
})

Theme.toTailwindCss({ themes: [acme] })
```

```css
@theme inline {
  --color-highlight: var(--highlight);
}
```

Add the output to the same stylesheet, after Fibre's, and `bg-highlight`, `text-highlight` and the rest follow the theme. Give it every theme the page can pick. A token that one theme lacks is still named, and shows as no colour under that theme.

## Coming from shadcn

The names follow shadcn's CSS variables, so `bg-background`, `text-muted-foreground`, `border-input` and `ring-ring` mean what they do there. Fibre adds roles of its own, such as `brand`, `success`, `warning` and the agent states, and never renames one. The [design page](../design.html) shows the whole system in the theme you pick.
