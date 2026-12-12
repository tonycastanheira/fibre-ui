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
  /** Names the box the drawing scrolls sideways in, when the figure is narrower than `minWidth`. */
  readonly drawingRegion: (options: { readonly title: string }) => string
}

/** The English defaults. */
export const chartLabels: ChartLabels = {
  showData: "Show data",
  dataRegion: ({ title }) => `${title}, data`,
  drawingRegion: ({ title }) => `${title}, chart`
}

/**
 * A size for text in a `ChartFigure`'s drawing that stays `px` CSS pixels on
 * screen however wide the drawing is drawn, such as `chartText(24)` for a
 * large total. Set it as the text's `font-size` style. Text without one is
 * drawn at 12 pixels.
 */
export const chartText = (px: number): string => `calc(var(--chart-px) * ${px})`

/**
 * Moves text in a `ChartFigure`'s drawing by screen pixels rather than
 * viewBox units, so its gap from what it labels stays the same at any width:
 * `chartNudge({ x: -6 })` is 6 pixels towards the start. Set it as the
 * text's `translate` style.
 */
export const chartNudge = (options: { readonly x?: number | undefined; readonly y?: number | undefined }): string =>
  `calc(var(--chart-px) * ${options.x ?? 0}) calc(var(--chart-px) * ${options.y ?? 0})`

/**
 * How wide the left gutter must be, in screen pixels, for y axis labels such
 * as "1,500" or "€20k": room for the longest at 12px, and the 6px gap.
 * Pass it as `ChartFigure`'s `gutters.left`.
 */
export const axisGutter = (labels: ReadonlyArray<string>): number =>
  Math.ceil(Math.max(1, ...labels.map((label) => label.length)) * 7.2) + 8

/**
 * The attributes and style of an axis label in a `ChartFigure`'s drawing:
 * centred on `y` beside a y axis, or hanging under `y` below an x axis, a
 * few screen pixels away from it. For a chart of your own.
 */
export const axisLabel = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** `y` for a label left of the y axis, ending at `x`; `x` for one under the x axis, centred on `x`. */
    readonly axis: "x" | "y"
    /** Where the axis meets the label's value, in viewBox units. */
    readonly x: number
    /** Where the axis meets the label's value, in viewBox units. */
    readonly y: number
  }
) =>
  h.svgText
    .attrs({
      x: String(options.x),
      y: String(options.y),
      "text-anchor": options.axis === "y" ? "end" : "middle",
      "dominant-baseline": options.axis === "y" ? "central" : "hanging",
      fill: "var(--muted-foreground)"
    })
    .style({ translate: options.axis === "y" ? chartNudge({ x: -6 }) : chartNudge({ y: 5 }) })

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
    /**
     * The drawing's SVG `viewBox`, such as "0 0 640 240". It scales to the
     * figure's width, but its text doesn't: every `<text>` is drawn 12
     * pixels tall on screen, or at the size `chartText` gives it, so
     * it stays readable on a phone and doesn't grow on a wide screen. Leave
     * room for text that size around the plot.
     */
    readonly viewBox: string
    /** The SVG elements of the chart itself. */
    readonly drawing: ReadonlyArray<View.Content<Msg>>
    /** Drawn just over the picture, such as the name of its y axis. */
    readonly above?: View.Content<Msg> | undefined
    /**
     * Room beside the drawing, in screen pixels, for the labels of its axes:
     * on the left for the y axis's, from `axisGutter`, and at the bottom for
     * the x axis's, 20 for one line. The viewBox then holds the plot alone,
     * and the labels sit outside it, so they keep their room on a phone.
     */
    readonly gutters?: { readonly left?: number | undefined; readonly bottom?: number | undefined } | undefined
    /**
     * The narrowest the drawing is drawn, in pixels. In a narrower figure it
     * keeps this width and scrolls sideways in a box that takes focus, so
     * the keyboard can scroll it too. For a drawing that can't fit its text
     * on a phone, such as a year of days. Left out, it always fits.
     */
    readonly minWidth?: number | undefined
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
  const [, , width = 640, height = 240] = options.viewBox.trim().split(/[\s,]+/).map(Number)
  // The drawing is its own size container, so `100cqw` is its width on
  // screen, and `--chart-px` is one screen pixel in viewBox units: the
  // viewBox width over the drawn width (`tan(atan2(a, b))` divides two
  // lengths). Text sized in it stays the same on screen at any width. With
  // a container the height no longer follows the viewBox, so `aspect-ratio`
  // keeps the shape. CSS outranks the text's `font-size` attribute.
  const drawing = h.svg
    .class("h-auto w-full overflow-visible [container-type:inline-size] [&_text]:[font-size:calc(var(--chart-px)*12)]")
    .style({
      aspectRatio: `${width} / ${height}`,
      "--chart-px": `calc(tan(atan2(${width}px, 100cqw)) * 1px)`,
      ...(options.minWidth === undefined ? {} : { minWidth: `${options.minWidth}px` }),
      // The gutters are padding, which the viewBox is drawn inside of. Sized
      // by its content box, so the shape and `100cqw` are the plot's alone.
      ...(options.gutters === undefined ? {} : {
        boxSizing: "content-box",
        width: `calc(100% - ${options.gutters.left ?? 0}px)`,
        paddingLeft: `${options.gutters.left ?? 0}px`,
        paddingBottom: `${options.gutters.bottom ?? 0}px`
      })
    })
    .attrs({ viewBox: options.viewBox, role: "img", "aria-label": `${options.title}. ${options.summary}` })
    .children(...options.drawing)
  return h.figure
    .class(cn("m-0 grid gap-3 rounded-lg border bg-card p-4 text-[13px]", options.class))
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
      options.above ?? "",
      options.minWidth === undefined
        ? drawing
        : h.div
          .class("overflow-x-auto overscroll-x-contain rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
          .attrs({ role: "region", "aria-label": labels.drawingRegion({ title: options.title }), tabindex: "0" })
          .children(drawing),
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
    /** Where the lines start on the x axis. Labels end 6 screen pixels to its left. */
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
      axisLabel(h, { axis: "y", x: options.left, y: options.y(tick) }).children(options.format(tick))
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
  // NaN, Infinity or nothing above 0 gives the default scale rather than NaN coordinates.
  if (!Number.isFinite(max) || max <= 0) return 1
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
  // The axis labels sit in the figure's gutters, outside the viewBox.
  const pad = { top: 12, right: 12, bottom: 0, left: 0 }
  const plotWidth = width - pad.left - pad.right
  const plotHeight = height - pad.top - pad.bottom
  const y = (value: number) => pad.top + plotHeight - (Math.max(0, value) / top) * plotHeight
  const band = plotWidth / Math.max(1, options.data.length)
  const center = (index: number) => pad.left + band * index + band / 2
  const grid = gridLines(h, { top, left: pad.left, right: width - pad.right, y, format })
  const xLabels = options.data.map((point, index) =>
    axisLabel(h, { axis: "x", x: center(index), y: pad.top + plotHeight }).children(point.label)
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
    gutters: { left: axisGutter(axisTicks(top).map(format)), bottom: 20 },
    table: {
      columns: ["", ...series.map((each) => each.label)],
      rows: options.data.map((point) => ({ label: point.label, cells: series.map((each) => format(point.values[each.key] ?? 0)) }))
    },
    dataLabel: options.dataLabel,
    labels: options.labels,
    class: options.class
  })
}
