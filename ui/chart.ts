import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One series: its key in each point's `values`, and its name in the legend. */
export type ChartSeries = { readonly key: string; readonly label: string }

/** One point on the x axis, with a value for each series. */
export type ChartPoint = { readonly label: string; readonly values: Readonly<Record<string, number>> }

const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

// Shapes for a line's points, so series differ by more than colour.
const marker = <Msg>(h: Html.H<Msg>, options: { readonly at: number; readonly x: number; readonly y: number; readonly color: string }) => {
  const { at, color, x, y } = options
  const shape = at % 3
  return shape === 0
    ? h.circle.attrs({ cx: String(x), cy: String(y), r: "3.5", fill: color })
    : shape === 1
    ? h.rect.attrs({ x: String(x - 3.5), y: String(y - 3.5), width: "7", height: "7", fill: color })
    : h.path.attrs({ d: `M${x} ${y - 4.5}L${x + 4.5} ${y + 3.5}H${x - 4.5}Z`, fill: color })
}

/** A tidy top for the axis: 1, 2 or 5 times a power of ten, at or above `max`. */
export const niceMax = (max: number): number => {
  if (max <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(max))
  return ([1, 2, 5, 10].map((step) => step * power).find((top) => top >= max)) ?? 10 * power
}

/**
 * A bar or line chart drawn in SVG from the theme's chart colours, with a
 * legend and four gridlines. It is a figure: the title and summary name it,
 * the drawing is one image to a screen reader, and "Show data" opens the
 * same numbers as a table, which serves everyone who can't read the
 * picture. Lines mark their points with different shapes, so series never
 * differ by colour alone. Up to five series; values from zero up.
 */
export const Chart = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    /** One sentence on what the chart shows, such as the trend. */
    readonly summary: string
    readonly kind: "bar" | "line"
    readonly series: ReadonlyArray<ChartSeries>
    readonly data: ReadonlyArray<ChartPoint>
    readonly format?: ((value: number) => string) | undefined
    readonly dataLabel?: string | undefined
    readonly height?: number | undefined
    readonly class?: string | undefined
  }
) => {
  const format = options.format ?? ((value: number) => value.toLocaleString())
  const series = options.series.slice(0, colors.length)
  const width = 640
  const height = options.height ?? 240
  const pad = { top: 12, right: 12, bottom: 28, left: 48 }
  const plotWidth = width - pad.left - pad.right
  const plotHeight = height - pad.top - pad.bottom
  const top = niceMax(Math.max(0, ...options.data.flatMap((point) => series.map((each) => point.values[each.key] ?? 0))))
  const y = (value: number) => pad.top + plotHeight - (Math.max(0, value) / top) * plotHeight
  const band = plotWidth / Math.max(1, options.data.length)
  const center = (index: number) => pad.left + band * index + band / 2
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((share) => share * top)
  const grid = ticks.map((tick) =>
    h.g.children(
      h.line.attrs({ x1: String(pad.left), x2: String(width - pad.right), y1: String(y(tick)), y2: String(y(tick)), stroke: "var(--border)", "stroke-width": "1" }),
      h.svgText.attrs({ x: String(pad.left - 8), y: String(y(tick) + 4), "text-anchor": "end", fill: "var(--muted-foreground)", "font-size": "11" })
        .children(format(tick))
    )
  )
  const xLabels = options.data.map((point, index) =>
    h.svgText.attrs({ x: String(center(index)), y: String(height - 8), "text-anchor": "middle", fill: "var(--muted-foreground)", "font-size": "11" })
      .children(point.label)
  )
  const barWidth = Math.max(2, (band * 0.7) / Math.max(1, series.length))
  const marks = options.kind === "bar"
    ? options.data.flatMap((point, index) =>
      series.map((each, at) => {
        const value = point.values[each.key] ?? 0
        const x = center(index) - (barWidth * series.length) / 2 + barWidth * at
        return h.rect.attrs({
          x: String(x + 1),
          y: String(y(value)),
          width: String(Math.max(1, barWidth - 2)),
          height: String(Math.max(0, pad.top + plotHeight - y(value))),
          rx: "2",
          fill: colors[at]!
        })
      })
    )
    : series.flatMap((each, at) => {
      const points = options.data.map((point, index) => ({ x: center(index), y: y(point.values[each.key] ?? 0) }))
      return [
        h.polyline.attrs({
          points: points.map((point) => `${point.x},${point.y}`).join(" "),
          fill: "none",
          stroke: colors[at]!,
          "stroke-width": "2",
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        }),
        ...points.map((point) => marker(h, { at, x: point.x, y: point.y, color: colors[at]! }))
      ]
    })
  return h.figure
    .class(cn("m-0 grid gap-3 rounded-lg border bg-card p-4 text-[13px]", options.class))
    .attr("data-chart", options.kind)
    .children(
      h.figcaption.class("grid gap-0.5").children(
        h.div.class("font-semibold").children(options.title),
        h.div.class("text-muted-foreground").children(options.summary)
      ),
      h.ul.class("m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs").attr("aria-hidden", "true").children(
        ...series.map((each, at) =>
          h.li.class("inline-flex items-center gap-1.5").children(
            h.svg.class("size-3").attrs({ viewBox: "0 0 12 12" }).children(
              options.kind === "bar"
                ? h.rect.attrs({ width: "12", height: "12", rx: "2", fill: colors[at]! })
                : marker(h, { at, x: 6, y: 6.5, color: colors[at]! })
            ),
            each.label
          )
        )
      ),
      h.svg
        .class("h-auto w-full")
        .attrs({ viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": `${options.title}. ${options.summary}` })
        .children(...grid, ...marks, ...xLabels),
      h.details.class("text-xs").children(
        h.summary.class("cursor-pointer text-muted-foreground hover:text-foreground").children(options.dataLabel ?? "Show data"),
        h.table.class("mt-2 w-full border-collapse tabular-nums").children(
          h.caption.class("sr-only").children(options.title),
          h.thead.children(
            h.tr.children(
              h.th.class("border-b py-1 pr-3 text-left font-medium").attr("scope", "col").children(""),
              ...series.map((each) => h.th.class("border-b py-1 pr-3 text-right font-medium").attr("scope", "col").children(each.label))
            )
          ),
          h.tbody.children(
            ...options.data.map((point) =>
              h.tr.children(
                h.th.class("py-1 pr-3 text-left font-normal").attr("scope", "row").children(point.label),
                ...series.map((each) => h.td.class("py-1 pr-3 text-right").children(format(point.values[each.key] ?? 0)))
              )
            )
          )
        )
      )
    )
}
