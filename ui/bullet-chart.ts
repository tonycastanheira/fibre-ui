import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A number against its target, such as sales against quota: a bar for the
 * value, a line for the target, and shaded ranges behind (poor, fair, good).
 * It is a `meter` whose value text names the target too ("€72k, target
 * €80k"), so the line isn't the only way to know it.
 */
export const BulletChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** What is measured, such as "Sales this quarter". Shown, and the meter's name. */
    readonly label: string
    /** The number now, drawn as the bar. */
    readonly value: number
    /** The number aimed for, drawn as the line. */
    readonly target: number
    /** The top of the scale. The bar and line stop at it. */
    readonly max: number
    /** Where the ranges behind the bar end, such as `[50, 75]`; the last runs to `max`. */
    readonly ranges?: ReadonlyArray<number> | undefined
    /** Writes a number for people, such as in thousands of euros. `toLocaleString` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The word before the target, shown and read out. "target" by default. */
    readonly targetLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const format = options.format ?? ((value: number) => value.toLocaleString())
  const at = (value: number) => `${Math.min(100, Math.max(0, (value / Math.max(1, options.max)) * 100))}%`
  const ranges = [...(options.ranges ?? []), options.max]
  const targetWord = options.targetLabel ?? "target"
  return h.div.class(cn("grid gap-1.5 text-[13px]", options.class)).children(
    h.div.class("flex items-baseline justify-between gap-3").attr("aria-hidden", "true").children(
      h.span.class("font-medium").children(options.label),
      h.span.class("tabular-nums").children(
        h.strong.children(format(options.value)),
        h.span.class("text-muted-foreground").children(` / ${targetWord} ${format(options.target)}`)
      )
    ),
    h.div
      .class("relative h-4 overflow-hidden rounded-sm")
      .attrs({
        role: "meter",
        "aria-label": options.label,
        "aria-valuemin": "0",
        "aria-valuemax": String(options.max),
        "aria-valuenow": String(options.value),
        "aria-valuetext": `${format(options.value)}, ${targetWord} ${format(options.target)}`
      })
      .children(
        ...ranges.map((end, index) =>
          h.span.key(String(index)).class("absolute inset-y-0 left-0").style({
            width: at(end),
            background: `color-mix(in oklab, var(--muted-foreground) ${[28, 18, 9, 5][Math.min(3, ranges.length - 1 - index)]}%, var(--card))`,
            zIndex: String(ranges.length - index)
          })
        ),
        h.span.class("absolute top-1/2 left-0 z-10 h-1.5 -translate-y-1/2 rounded-r-sm bg-foreground").style({ width: at(options.value) }),
        h.span.class("absolute inset-y-0 z-10 w-0.5 bg-brand").style({ left: at(options.target) })
      )
  )
}
