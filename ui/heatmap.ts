import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A grid of numbers shaded by size, such as sign-ups by weekday and hour.
 * It is a real table, so a screen reader moves through it cell by cell with
 * the row and column read out, and each cell shows its number unless
 * `showValues` is off, so the shade is never the only sign.
 */
export const Heatmap = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    readonly summary?: string | undefined
    readonly rows: ReadonlyArray<string>
    readonly columns: ReadonlyArray<string>
    /** One array per row, one number per column. */
    readonly values: ReadonlyArray<ReadonlyArray<number>>
    readonly format?: ((value: number) => string) | undefined
    readonly showValues?: boolean | undefined
    readonly color?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const format = options.format ?? ((value: number) => value.toLocaleString())
  const all = options.values.flat()
  const low = Math.min(...all, 0)
  const high = Math.max(...all, low + 1)
  const color = options.color ?? "var(--chart-1)"
  const share = (value: number) => (value - low) / (high - low)
  return h.figure.class(cn("m-0 grid gap-3 rounded-lg border bg-card p-4 text-[13px]", options.class)).attr("data-chart", "heatmap").children(
    h.figcaption.class("grid gap-0.5").children(
      h.div.class("font-semibold").children(options.title),
      options.summary === undefined ? "" : h.div.class("text-muted-foreground").children(options.summary)
    ),
    h.div.class("overflow-x-auto").children(
      h.table.class("w-full border-separate border-spacing-0.5 text-xs tabular-nums").children(
        h.caption.class("sr-only").children(options.title),
        h.thead.children(
          h.tr.children(
            h.td,
            ...options.columns.map((column) => h.th.attr("scope", "col").class("px-1 pb-1 font-normal text-muted-foreground").children(column))
          )
        ),
        h.tbody.children(
          ...options.rows.map((row, r) =>
            h.tr.children(
              h.th.attr("scope", "row").class("pr-2 text-left font-normal whitespace-nowrap text-muted-foreground").children(row),
              ...options.columns.map((_, c) => {
                const value = options.values[r]?.[c] ?? 0
                // The number sits on a card-coloured chip, so it reads in every theme whatever the shade.
                return h.td
                  .class("h-8 min-w-8 rounded-sm p-1 text-center")
                  .style({ background: `color-mix(in oklab, ${color} ${Math.round(8 + share(value) * 92)}%, var(--card))` })
                  .children(
                    options.showValues === false
                      ? h.span.class("sr-only").children(format(value))
                      : h.span.class("inline-block min-w-5 rounded-sm bg-card px-1 text-foreground").children(format(value))
                  )
              })
            )
          )
        )
      )
    )
  )
}
