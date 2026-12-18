---
description: A theme is a Schema value. Make one from a starter theme, check it, and write it out as CSS variables.
---

# Themes

A Fibre UI theme holds the colour of every role in light and dark, the shape (fonts, radius, spacing and motion), and any tokens your product adds. It is a value of the `Theme` Schema, so a theme that is wrong fails when it is made, not as a colour that quietly doesn't show.

## Make a theme

Start from the theme that is closest and give only what differs. `Theme.make` takes:

| Option | What it is |
| --- | --- |
| `name` | What `data-theme` on the page selects. Lower case, digits and hyphens, starting with a letter |
| `from` | The theme to start from, such as `Theme.fibre` |
| `light`, `dark` | Roles to change in each colour scheme. The rest come from `from` |
| `shape` | `fontSans`, `fontMono`, `radius`, `spacing`, `durationFast`, `durationSlow`, `easing` |
| `custom` | Tokens of your own, each with a `light` and a `dark` value |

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
```

Custom tokens add to the ones `from` already has, so a theme made from your own theme keeps its tokens.

### What it checks

`make` decodes the whole result with the Schema and throws if it isn't a valid theme. It fails on:

- a name that can't be a `data-theme` value, such as `"Acme Brand"`;
- an empty colour, or one with spaces around it;
- a misspelt role, such as `brnad`: an unknown key is an error, not dropped;
- a custom token name that can't be a CSS variable, such as `"Chart 1"`;
- a duration that isn't a CSS time, such as `"fast"` (`"150ms"` and `"0.2s"` pass).

A theme is made once, when the app starts or the CSS is built, so throwing is the point: you find out at once. A colour is not parsed. Any value CSS accepts passes, which is why contrast is checked separately (below).

## The starter themes

- `Theme.fibre` is Fibre UI's own: ink on a cool paper, with a deep teal brand. Radius `6px`.
- `Theme.effect` is plain black on white, the same colours as effectcn's default theme, for a project that wants a neutral start. Radius `8px`.

Both name Inter and JetBrains Mono first and fall back to the system's fonts. Load the fonts yourself if you want them.

## The colour roles

A component asks for a role, such as `muted-foreground`, and the theme decides what it is. The role names follow shadcn's CSS variables. Each `…Foreground` role is the text drawn on the role of the same name.

### Surfaces

`background`, `card`, `popover`, `muted`, `accent`, `secondary`.

### Text and lines

`foreground`, `cardForeground` (text on a card), `popoverForeground` (text on a popover, a menu or a dialog), `mutedForeground`, `accentForeground`, `secondaryForeground`, `border`, `input` (a field's outline), `ring` (the focus outline).

### Action and brand

`primary` and `primaryForeground`; `brand` (what is selected or filled in, such as a ticked box or a meter) and `brandForeground`; `brandSoft`, a lighter fill that carries dark text, and `brandSoftForeground`; `brandWash`, a faint tint behind content; `destructive` and `destructiveForeground`. `shadowColor` is what the shadows are mixed from.

### Status

`success` and `warning`.

### Agent states

`agentWorking`, `agentWaiting` (paused for you, such as an approval), `agentDone` and `agentFailed`, for a run, a tool call or a step. Each has a `…Wash` to put behind it, such as `agentWaitingWash`.

### Charts

`chart1` to `chart5` colour a chart's series in order.

These are some of them in the theme you have picked in the header:

::Swatches

The [design page](../design.html) shows every role, in both starter themes.

## Write it as CSS

`Theme.toCss` writes a theme as CSS variables. A role becomes its kebab-case name, so `mutedForeground` is `--muted-foreground` and `chart1` is `--chart-1`. A custom token keeps its name: `highlight` is `--highlight`. The shape becomes `--font-sans`, `--radius`, `--spacing`, `--duration-fast` and the rest, with three radii and two shadows worked out from them.

```ts
const css = [
  Theme.toCss({ theme: Theme.fibre, isDefault: true }),
  Theme.toCss({ theme: acme })
].join("\n")
```

With `isDefault`, the theme also applies when the page sets no `data-theme`. Give it to one theme only. Write the result to a stylesheet when you build, or put it in a `style` element when the app starts.

## Pick a theme on the page

The page picks a theme with `data-theme` on the root element, and dark mode with the `dark` class:

```ts
document.documentElement.setAttribute("data-theme", "acme")
document.documentElement.classList.add("dark")
```

An element inside the page can take another theme with its own `data-theme`. It follows the page into dark mode. Give it the `light` class to keep it light on a dark page, or the `dark` class to make it dark on a light one.

## Check its contrast

`Theme.audit` measures every pair a component relies on, in light and dark. Text on the fill it sits on needs 4.5:1. The focus ring, `brand`, the status colours and the chart colours need 3:1 against the background, and a field's `input` border needs 3:1 against the background, a card and a muted panel. Each result gives the mode, the two roles, the ratio it needs, the ratio it has, and whether it passes.

Put it in a test, so a colour change that breaks contrast fails the build:

```ts
import { Theme } from "fibre-ui"
import { expect, it } from "vitest"
import { acme } from "./theme.ts"

it("keeps acme readable in light and dark", () => {
  expect(Theme.audit(acme).filter((check) => !check.passes)).toEqual([])
})
```

`Theme.contrast` gives one ratio, from 1 to 21:

```ts
Theme.contrast({ foreground: "#767676", background: "#ffffff" }) // about 4.54
```

`Theme.checks` is the list of pairs `audit` measures, if you want to show them yourself.

## Limits

- `audit` and `contrast` measure hex colours only: `#rgb` or `#rrggbb`. Any other CSS colour, such as `oklch(…)` or `color-mix(…)`, has no ratio, so `contrast` gives `undefined` and the pair doesn't pass. Check those in a browser.
- `make` doesn't parse colours. A value CSS can't read is accepted, and shows as no colour.
- The roles are fixed. To add a colour, add a custom token, and name it for Tailwind with `Theme.toTailwindCss` ([Tailwind CSS](tailwind.html)).

Next, [Tailwind CSS](tailwind.html) turns these variables into classes, and [Density and motion](density-and-motion.html) covers the rest of the shape.
