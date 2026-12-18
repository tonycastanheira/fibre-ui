---
description: Any Lucide icon, drawn in the theme's colour and stroke, and hidden from screen readers unless it means something on its own.
---

# Icons

`@fibre/icon` draws any of [Lucide](https://lucide.dev)'s icons with Fibre's look. It takes the text colour around it and the theme's stroke width, so every icon on a page changes together. The other components use it for their own icons, so yours match them.

## Add it

```bash
bunx shadcn@latest add @fibre/icon
```

The CLI copies `icon.ts` into your project and installs the `lucide` package with it. Components that draw icons bring it with them, so you may have it already.

## Draw an icon

Import the icon by name from `lucide` and pass it as `icon`:

```ts
import { Download } from "lucide"
import { Icon } from "#ui/icon"

h.button.attr("type", "button").children(Icon(h, { icon: Download }), "Download")
```

Lucide names each icon in PascalCase: `chevron-down` on lucide.dev is `ChevronDown` in the package. Import only the icons you use, and your bundler leaves the rest out.

The [icons page](../icons.html) lists every icon, with search by name or by meaning, and gives the import for the one in focus.

## Options

| Option | What it does |
| --- | --- |
| `icon` | The icon, imported by name from `lucide` |
| `label` | Names an icon that stands alone. Leave it out when text beside it already says it |
| `strokeWidth` | A stroke width for this icon only, on Lucide's 24 unit grid |
| `absoluteStroke` | Keeps the stroke the same width in pixels at any size, instead of thinning as the icon shrinks |
| `class` | Your classes, added last so they win |

## Size and colour

An icon is `size-4` (16 pixels at the default density) and doesn't shrink in a flex row. Change it with a class:

```ts
Icon(h, { icon: Download, class: "size-5" })
```

Classes are merged with `cn`, so `size-5` replaces `size-4` rather than fighting it. The size follows the theme's spacing, so an icon grows and shrinks with the [density](density-and-motion.html).

The stroke is `currentColor`, so the icon takes the text colour of what it sits in. Colour it with a text class, such as `text-muted-foreground` or `text-agent-done`, on the icon or on its parent.

## Stroke

Every icon's stroke width is the theme's `--icon-stroke`. `fibre-ui/tailwind.css` sets it to 1.75, a touch finer than Lucide's 2. Without the stylesheet it falls back to 2.

Set the variable to change every icon at once, on the page or on one part of it:

```css
:root {
  --icon-stroke: 1.5;
}
```

`strokeWidth` sets one icon's stroke instead, such as a heavier tick. A stroke is drawn on the 24 unit grid, so it thins as the icon gets smaller: at `size-3`, a stroke of 2 draws at 1 pixel. With `absoluteStroke`, the stroke keeps its width in pixels at any size.

## Screen readers

An icon is decoration by default. It is drawn with `aria-hidden="true"`, because the button or link around it carries the name:

```ts
h.button.attr("type", "button").children(Icon(h, { icon: Download }), "Download")
```

A screen reader says "Download, button", once.

Give `label` only when the icon stands alone and means something, such as a status with no word beside it. The icon is then an image with that name:

```ts
import { CircleCheck } from "lucide"

Icon(h, { icon: CircleCheck, label: "Done", class: "text-agent-done" })
```

An icon-only button is different: the button needs the name, not the icon. Leave the icon unlabelled and give the button an `aria-label`:

```ts
h.button.attrs({ type: "button", "aria-label": "Download" }).children(Icon(h, { icon: Download }))
```

Status is never shown by colour alone. A coloured icon is fine when it comes with a word, or when its label says the state. See [Accessibility](accessibility.html).

## Shapes it draws

Lucide draws its icons from six SVG shapes: `path`, `circle`, `rect`, `line`, `ellipse` and `polyline`. `Icon` draws each of them. Anything else is left out rather than guessed at.

## Licence

Lucide's icons are ISC licensed. They come from Lucide's own package, installed in your project, not copied into Fibre's code.
