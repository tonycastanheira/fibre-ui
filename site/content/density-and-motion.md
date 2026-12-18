---
description: One value sets how tight or roomy the interface is, and three set how it moves. All of them live in the theme's shape.
---

# Density and motion

A theme's `shape` holds what doesn't change between light and dark: the fonts, the radius, the spacing, and the motion. This page covers the last two. Both are written out by `Theme.toCss` as CSS variables, and `fibre-ui/tailwind.css` points Tailwind's own settings at them, so the classes you already write follow the theme.

## Density

`shape.spacing` is the unit Tailwind works every padding, gap and height out from. `h-8` is 8 times it, `px-3` is 3 times it, `gap-2` is 2 times it. Change the one value and the whole interface gets tighter or roomier, every component at once, including the ones you write yourself.

`Theme.density` has three values to start from:

| Name | `--spacing` | What it is for |
| --- | --- | --- |
| `compact` | `0.225rem` | Dense tools: tables, consoles, admin pages |
| `comfortable` | `0.25rem` | Tailwind's own unit, and both starter themes' |
| `spacious` | `0.275rem` | Pages read more than worked in |

```ts
import { Theme } from "fibre-ui"

const dense = Theme.make({
  name: "dense",
  from: Theme.fibre,
  shape: { spacing: Theme.density.compact }
})
```

`spacing` takes any CSS length, so a value between these works too. It is checked to be there, not parsed.

### Keep targets large enough

At `compact`, keep controls at `h-7` or taller. Anything smaller drops under the 24 pixel target size WCAG 2.5.8 asks for. The same holds for an icon button you size yourself.

### One area denser than the rest

Density is a theme value, so it changes with `data-theme`. To make one panel denser, make a second theme from the first with only `spacing` changed, and set its name on the panel's element:

```ts
const css = [
  Theme.toCss({ theme: Theme.fibre, isDefault: true }),
  Theme.toCss({ theme: dense })
].join("\n")
```

An element with `data-theme="dense"` then lays out at the compact unit. The colours are the same, because `dense` copied them.

## Motion

Three values set how things move:

| Shape | CSS variable | What it is for | `Theme.fibre` | `Theme.effect` |
| --- | --- | --- | --- | --- |
| `durationFast` | `--duration-fast` | Hovers, presses and colour changes | `140ms` | `150ms` |
| `durationSlow` | `--duration-slow` | Things that open, close and move: menus, dialogs, drawers | `260ms` | `300ms` |
| `easing` | `--easing` | The curve both use | `cubic-bezier(0.2, 0, 0, 1)` | `cubic-bezier(0.4, 0, 0.2, 1)` |

A duration has to be a CSS time, such as `150ms` or `0.2s`. `Theme.make` throws on anything else, such as `"fast"`. The easing is any CSS timing function, checked to be there.

```ts
const calm = Theme.make({
  name: "calm",
  from: Theme.fibre,
  shape: { durationFast: "180ms", durationSlow: "320ms" }
})
```

### In Tailwind

- A transition with no duration class, such as `transition-colors` or `transition`, takes `--duration-fast` and the theme's curve. This is what most hovers need, and it needs no extra class.
- `ease-standard` names the theme's curve, for a transition that sets its own duration.
- `duration-(--duration-slow)` uses the slow duration, and `duration-(--duration-fast)` the fast one by name.
- A class with a fixed time, such as `duration-150`, keeps it and ignores the theme.

```ts
h.div.class("transition-[opacity,transform] duration-(--duration-slow) ease-standard")
```

The components use the same classes and variables, so a theme with other values changes their motion together, from a button's hover to a drawer sliding in.

### Outside Tailwind

The variables work in plain CSS, too:

```css
.panel {
  transition: transform var(--duration-slow) var(--easing);
}
```

## Reduced motion

For people who ask their system for reduced motion, `fibre-ui/tailwind.css` makes every animation and transition finish at once, runs a looping animation once and stops it, and turns smooth scrolling off. The rule uses `!important`, so a class with its own duration can't bring motion back.

Your theme's durations don't change this: reduced motion wins over any theme. Where something should look different rather than only stop, such as a spinner that becomes a still ring, use Tailwind's `motion-safe:` and `motion-reduce:` variants on it. Each component page's guidelines say what it does with reduced motion.

The [design page](../design.html) shows the densities and the motion values of the theme you pick, and [Accessibility](accessibility.html) covers what else Fibre checks.
