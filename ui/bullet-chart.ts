import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A number against its target, such as sales against quota: a bar for the
 * value, a line for the target, and shaded ranges behind (poor, fair, good),
 * darkest nearest zero. It fills from the start of the line, so from the right in
 * right-to-left text.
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
  const percent = (value: number) => (options.max <= 0 ? 0 : Math.min(100, Math.max(0, (value / options.max) * 100)))
  const at = (value: number) => `${percent(value)}%`
  const ranges = [...(options.ranges ?? []), options.max]
  const targetWord = options.targetLabel ?? "target"
  return h.div.class(cn("grid gap-1.5 text-[13px]", options.class)).children(
    h.div.class("flex flex-wrap items-baseline justify-between gap-x-3").attr("aria-hidden", "true").children(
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
        // The first range, nearest zero (poor), is the darkest, each later one lighter.
        ...ranges.map((end, index) =>
          h.span.key(String(index)).class("absolute inset-y-0 start-0").style({
            width: at(end),
            background: `color-mix(in oklab, var(--muted-foreground) ${[28, 18, 12, 8][Math.min(3, index)]}%, var(--card))`,
            zIndex: String(ranges.length - index)
          })
        ),
        h.span.class("absolute start-0 top-1/2 z-10 h-1.5 -translate-y-1/2 rounded-e-sm bg-foreground").style({ width: at(options.value) }),
        // Pulled back by its own share of its 2px, so a target at the end of the scale stays inside the clipped track.
        h.span.class("absolute inset-y-0 z-10 w-0.5 bg-brand").style({ insetInlineStart: `calc(${at(options.target)} - ${percent(options.target) / 50}px)` })
      )
  )
}
