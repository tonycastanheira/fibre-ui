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
    /** Shown above the grid, and the table's caption for a screen reader. */
    readonly title: string
    /** One sentence under the title saying what the grid shows, such as "Busiest on weekday mornings." */
    readonly summary?: string | undefined
    /** The row headings, down the left. */
    readonly rows: ReadonlyArray<string>
    /** The column headings, across the top. */
    readonly columns: ReadonlyArray<string>
    /** One array per row, one number per column. */
    readonly values: ReadonlyArray<ReadonlyArray<number>>
    /** Writes each number. A number in the `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The language the numbers are written in, as a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    /** Shows each cell's number. On by default; when off, the numbers are only read out. */
    readonly showValues?: boolean | undefined
    /** The colour of the largest number, as any CSS colour. `var(--chart-1)` by default. */
    readonly color?: string | undefined
    /** Names the box the grid scrolls in, which keyboard users can focus. The `title` by default. */
    readonly scrollLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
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
    // A named, focusable region, so keyboard users can scroll a wide grid sideways with the arrow keys.
    h.div.class("overflow-x-auto").attrs({ role: "region", "aria-label": options.scrollLabel ?? options.title, tabindex: "0" }).children(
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
              h.th.attr("scope", "row").class("pe-2 text-start font-normal whitespace-nowrap text-muted-foreground").children(row),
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
