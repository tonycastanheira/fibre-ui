import type { Html } from "effect/ui/html"
import type { IconNode } from "lucide"
import { cn } from "#lib/cn"

/**
 * One shape of an icon, drawn with the element Lucide names. Lucide draws
 * with these six; anything else is left out rather than guessed at.
 */
const shape = <Msg>(h: Html.H<Msg>, [tag, attrs]: IconNode[number]) => {
  const values = Object.fromEntries(
    Object.entries(attrs).flatMap(([name, value]) => (value === undefined ? [] : [[name, String(value)]]))
  )
  switch (tag) {
    case "path":
      return h.path.attrs(values)
    case "circle":
      return h.circle.attrs(values)
    case "rect":
      return h.rect.attrs(values)
    case "line":
      return h.line.attrs(values)
    case "ellipse":
      return h.ellipse.attrs(values)
    case "polyline":
      return h.polyline.attrs(values)
    default:
      return undefined
  }
}

/**
 * A Lucide icon, drawn in the theme: `Icon(h, { icon: ChevronDown })`, with
 * `import { ChevronDown } from "lucide"`. It takes the text colour, and its
 * stroke is the theme's `--icon-stroke` (1.75 in Fibre's base styles, 2 if
 * unset), so every icon on the page changes together.
 *
 * An icon is decoration by default, hidden from screen readers, because the
 * button or link around it carries the name. Give `label` only when the icon
 * stands alone and means something, such as a status: it is then an image
 * with that name.
 */
export const Icon = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The icon, imported by name from `lucide`, such as `ChevronDown`. Browse them at lucide.dev or on the icons page. */
    readonly icon: IconNode
    /** Names an icon that stands alone, such as "Warning". Leave it out when text beside the icon already says it. */
    readonly label?: string | undefined
    /** A stroke width for this icon only, on Lucide's 24 unit grid. The theme's `--icon-stroke` by default. */
    readonly strokeWidth?: number | undefined
    /** Keeps the stroke the same width in pixels at any size, instead of thinning as the icon shrinks. */
    readonly absoluteStroke?: boolean | undefined
    readonly class?: string | undefined
  }
) =>
  h.svg
    .class(cn(
      "size-4 shrink-0 [stroke-width:var(--icon-stroke,2)]",
      options.absoluteStroke === true && "[&_*]:[vector-effect:non-scaling-stroke]",
      options.class
    ))
    .attrs({
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      ...(options.label === undefined ? { "aria-hidden": "true" } : { role: "img", "aria-label": options.label }),
      ...(options.strokeWidth === undefined ? {} : { style: `stroke-width: ${options.strokeWidth}` })
    })
    .children(...options.icon.map((each) => shape(h, each)))
