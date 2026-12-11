import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One series: its key in each point's `values`, and its name in the legend. */
export type ChartSeries = { readonly key: string; readonly label: string }

/** One point on the x axis, with a value for each series. */
export type ChartPoint = { readonly label: string; readonly values: Readonly<Record<string, number>> }

/** The theme's five chart colours, in order. */
export const chartColors: ReadonlyArray<string> = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]
const colors = chartColors

/** Every piece of text a chart's frame shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type ChartLabels = {
  /** The control that opens the table. */
  readonly showData: string
  /** Names the scrolling box the table sits in. */
  readonly dataRegion: (options: { readonly title: string }) => string
}

/** The English defaults. */
export const chartLabels: ChartLabels = {
  showData: "Show data",
  dataRegion: ({ title }) => `${title}, data`
}

/** The numbers behind a chart: a header for each column, and a row for each label. */
export interface ChartTable {
  readonly columns: ReadonlyArray<string>
  readonly rows: ReadonlyArray<{ readonly label: string; readonly cells: ReadonlyArray<string> }>
}

/**
 * The frame every Fibre UI chart shares: a `<figure>` named by its title and
 * summary, an optional legend, the drawing as one image, and "Show data"
 * opening the same numbers as a table. For a chart of your own.
 */
export const ChartFigure = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The chart's name, shown at the top and read with the drawing. */
    readonly title: string
    /** One sentence on what the chart shows, shown under the title and read with the drawing. */
    readonly summary: string
    /** What kind of chart it is, set as `data-chart`, such as "bar". */
    readonly kind: string
    /** A key for each series: its name and a swatch drawn in a 12 by 12 box. Hidden from screen readers, which get the table. */
    readonly legend?: ReadonlyArray<{ readonly label: string; readonly swatch: View.Content<Msg> }> | undefined
    /** The drawing's SVG `viewBox`, such as "0 0 640 240". It scales to the figure's width. */
    readonly viewBox: string
    /** The SVG elements of the chart itself. */
    readonly drawing: ReadonlyArray<View.Content<Msg>>
    /**
     * Draws the drawing's text at 1.8 times its size when the figure is under 28rem (448px) wide.
     * For a drawing about 640 wide, whose 11-unit labels would otherwise shrink to 5px on a phone.
     */
    readonly growText?: boolean | undefined
    /** The same numbers as a table, opened by "Show data". */
    readonly table: ChartTable
    /** Drawn under the picture, such as a legend with numbers. */
    readonly below?: View.Content<Msg> | undefined
    /** The text of the control that opens the table. "Show data" by default. Wins over `labels.showData`. */
    readonly dataLabel?: string | undefined
    /** Your own wording for the frame's text, such as a translation. See `ChartLabels`. */
    readonly labels?: Partial<ChartLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...chartLabels, ...options.labels }
  return h.figure
    .class(cn("m-0 grid gap-3 rounded-lg border bg-card p-4 text-[13px]", options.growText === true && "@container", options.class))
    .attr("data-chart", options.kind)
    .children(
      h.figcaption.class("grid gap-0.5").children(
        h.div.class("font-semibold").children(options.title),
        h.div.class("text-muted-foreground").children(options.summary)
      ),
      options.legend === undefined || options.legend.length === 0
        ? ""
        : h.ul.class("m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs").attr("aria-hidden", "true").children(
          ...options.legend.map((entry) =>
            h.li.class("inline-flex items-center gap-1.5").children(
              h.svg.class("size-3").attrs({ viewBox: "0 0 12 12" }).children(entry.swatch),
              entry.label
            )
          )
        ),
      h.svg
        // CSS outranks the text's `font-size` attribute; 20 units is about 9px in a phone-wide card.
        .class(cn("h-auto w-full overflow-visible", options.growText === true && "@max-[28rem]:[&_text]:text-[20px]"))
        .attrs({ viewBox: options.viewBox, role: "img", "aria-label": `${options.title}. ${options.summary}` })
        .children(...options.drawing),
      options.below ?? "",
      h.details.class("text-xs").children(
        // `py-1` keeps the control at least 24px tall, a comfortable target on touch screens.
        h.summary.class("w-fit cursor-pointer py-1 text-muted-foreground hover:text-foreground").children(options.dataLabel ?? labels.showData),
        // A named, focusable region, so keyboard users can scroll a long or wide table.
        h.div.class("mt-1 max-h-72 overflow-auto").attrs({ role: "region", "aria-label": labels.dataRegion({ title: options.title }), tabindex: "0" }).children(
          h.table.class("w-full border-collapse tabular-nums").children(
            h.caption.class("sr-only").children(options.title),
            h.thead.children(
              h.tr.children(
                ...options.table.columns.map((column, index) =>
                  h.th.class(cn("sticky top-0 border-b bg-card py-1 pe-3 font-medium", index === 0 ? "text-start" : "text-end")).attr("scope", "col")
                    .children(
                      // The corner over the row headers is usually blank on screen. An empty header names
                      // nothing, so a screen reader hears the chart's title there instead.
                      index === 0 && column === "" ? h.span.class("sr-only").children(options.title) : column
                    )
                )
              )
            ),
            h.tbody.children(
              ...options.table.rows.map((row) =>
                h.tr.children(
                  h.th.class("py-1 pe-3 text-start font-normal").attr("scope", "row").children(row.label),
                  ...row.cells.map((cell) => h.td.class("py-1 pe-3 text-end").children(cell))
                )
              )
            )
          )
        )
      )
    )
}

/**
 * Where an axis from zero to `top` gets its gridlines and labels: at quarters of `top`
 * when it is 2 times a power of ten, at fifths otherwise, so with a `top` from `niceMax`
 * every label is a round number (100, 200… 500, never 125 and 375). For a chart of your own.
 */
export const axisTicks = (top: number): ReadonlyArray<number> => {
  const steps = Math.abs(top / 10 ** Math.floor(Math.log10(top)) - 2) < 1e-9 ? 4 : 5
  // `top * step / steps`, not `top * share`: 0.6 * 500 is 299.99999999999994.
  return Array.from({ length: steps + 1 }, (_, step) => (top * step) / steps)
}

/** The y axis's gridlines and labels, from `top` down to zero, for a chart of your own. */
export const gridLines = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The axis's top value, such as from `niceMax`. Lines are drawn at zero and at each quarter of it when it is 2 times a power of ten, each fifth otherwise, so labels are round numbers. */
    readonly top: number
    /** Where the lines start on the x axis. Labels sit 8 units to its left. */
    readonly left: number
    /** Where the lines end on the x axis. */
    readonly right: number
    /** Turns a value into its y position in the drawing. */
    readonly y: (value: number) => number
    /** Writes a value for its label. */
    readonly format: (value: number) => string
  }
) =>
  axisTicks(options.top).map((tick) =>
    h.g.children(
      h.line.attrs({ x1: String(options.left), x2: String(options.right), y1: String(options.y(tick)), y2: String(options.y(tick)), stroke: "var(--border)", "stroke-width": "1" }),
      h.svgText.attrs({ x: String(options.left - 8), y: String(options.y(tick) + 4), "text-anchor": "end", fill: "var(--muted-foreground)", "font-size": "11" })
        .children(options.format(tick))
    )
  )

/** A point's marker: a circle, a square or a triangle by series, so series differ by more than colour. */
export const marker = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The series' index: 0 draws a circle, 1 a square, 2 a triangle, and so on round. */
    readonly at: number
    /** The point's x position in the drawing. */
    readonly x: number
    /** The point's y position in the drawing. */
    readonly y: number
    /** The fill, such as one of `chartColors`. */
    readonly color: string
  }
) => {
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
    /** The chart's name, shown at the top and read with the drawing. */
    readonly title: string
    /** One sentence on what the chart shows, such as the trend. */
    readonly summary: string
    /** `bar` for amounts side by side; `line` for change over time. */
    readonly kind: "bar" | "line"
    /** The series, up to five; any more are left out. Each `key` names its value in every point. */
    readonly series: ReadonlyArray<ChartSeries>
    /** The points along the x axis, in order. A missing value counts as zero. */
    readonly data: ReadonlyArray<ChartPoint>
    /** Writes a value for the axis and the table, such as a currency. `Intl.NumberFormat` for `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The text of the control that opens the table. "Show data" by default. Wins over `labels.showData`. */
    readonly dataLabel?: string | undefined
    /** Your own wording for the chart's text, such as a translation. See `ChartLabels`. */
    readonly labels?: Partial<ChartLabels> | undefined
    /** A BCP 47 tag such as "pt-BR", for writing numbers. The browser's when left out. */
    readonly locale?: string | undefined
    /** The drawing's height in viewBox units, against a width of 640; 240 by default. */
    readonly height?: number | undefined
    readonly class?: string | undefined
  }
) => {
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const series = options.series.slice(0, colors.length)
  const height = options.height ?? 240
  const top = niceMax(Math.max(0, ...options.data.flatMap((point) => series.map((each) => point.values[each.key] ?? 0))))
  const width = 640
  const pad = { top: 12, right: 12, bottom: 28, left: 48 }
  const plotWidth = width - pad.left - pad.right
  const plotHeight = height - pad.top - pad.bottom
  const y = (value: number) => pad.top + plotHeight - (Math.max(0, value) / top) * plotHeight
  const band = plotWidth / Math.max(1, options.data.length)
  const center = (index: number) => pad.left + band * index + band / 2
  const grid = gridLines(h, { top, left: pad.left, right: width - pad.right, y, format })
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
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: options.kind,
    legend: series.map((each, at) => ({
      label: each.label,
      swatch: options.kind === "bar"
        ? h.rect.attrs({ width: "12", height: "12", rx: "2", fill: colors[at]! })
        : marker(h, { at, x: 6, y: 6.5, color: colors[at]! })
    })),
    viewBox: `0 0 ${width} ${height}`,
    drawing: [...grid, ...marks, ...xLabels],
    growText: true,
    table: {
      columns: ["", ...series.map((each) => each.label)],
      rows: options.data.map((point) => ({ label: point.label, cells: series.map((each) => format(point.values[each.key] ?? 0)) }))
    },
    dataLabel: options.dataLabel,
    labels: options.labels,
    class: options.class
  })
}
