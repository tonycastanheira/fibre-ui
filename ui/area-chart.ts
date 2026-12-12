import type { Html } from "effect/ui/html"
import { axisGutter, axisLabel, axisTicks, type ChartLabels, type ChartPoint, type ChartSeries, chartColors, ChartFigure, gridLines, niceMax } from "#ui/chart"

/** Every piece of text the area chart shows. Pass your own to translate it. */
export type AreaChartLabels = {
  /** The control that opens the table. */
  readonly showData: string
  /** The table's last column when `stacked`. */
  readonly total: string
}

/** The English defaults. */
export const areaChartLabels: AreaChartLabels = {
  showData: "Show data",
  total: "Total"
}

/**
 * An area chart: each series as a filled line, side by side or `stacked`
 * so the top edge is the total. Same frame as `chart`: a figure named by its
 * title and summary, one image to a screen reader, and the numbers in a
 * table under "Show data". Lines are dashed differently per series, so they
 * never differ by colour alone.
 */
export const AreaChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Shown above the chart, and the first part of its name for a screen reader. */
    readonly title: string
    /** One sentence on what the chart shows, such as the trend. Shown under the title and read out after it. */
    readonly summary: string
    /** The series, each a `key` into every point's `values` and a `label` for the legend. Up to five; more are dropped. */
    readonly series: ReadonlyArray<ChartSeries>
    /** The points along the x axis, in order, each with a `label` and a value for each series. */
    readonly data: ReadonlyArray<ChartPoint>
    /** Stacks each series on the ones before it, so the top edge is the total, and adds a Total column to the table. */
    readonly stacked?: boolean | undefined
    /** Writes a number for the axis and the table. `Intl.NumberFormat` in `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The language for numbers, a BCP 47 tag such as "pt-BR". The browser's when left out. */
    readonly locale?: string | undefined
    /** The drawing's height in SVG units against a width of 640. 240 by default. */
    readonly height?: number | undefined
    /** The words that open the table. `labels.showData` ("Show data") when left out. */
    readonly dataLabel?: string | undefined
    /** Your own wording for the text it shows, such as a translation. `dataLabel` wins over `labels.showData`. */
    readonly labels?: (Partial<AreaChartLabels> & Partial<Pick<ChartLabels, "dataRegion">>) | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...areaChartLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const series = options.series.slice(0, chartColors.length)
  const width = 640
  const height = options.height ?? 240
  // The axis labels sit in the figure's gutters, outside the viewBox; the
  // first and last point keep a little room for their labels' halves.
  const pad = { top: 12, right: 12, bottom: 0, left: 12 }
  const plotHeight = height - pad.top - pad.bottom
  // The value as given, for the table, and clamped at zero, for the drawing: an area can't fall below its baseline.
  const valueOf = (point: ChartPoint, key: string) => point.values[key] ?? 0
  const drawnOf = (point: ChartPoint, key: string) => Math.max(0, valueOf(point, key))
  // Each series' baseline and top at each point: stacked on the ones before it, or from zero.
  const layers = series.map((each, at) =>
    options.data.map((point) => {
      const base = options.stacked === true ? series.slice(0, at).reduce((sum, below) => sum + drawnOf(point, below.key), 0) : 0
      return { base, top: base + drawnOf(point, each.key) }
    })
  )
  const top = niceMax(Math.max(0, ...layers.flatMap((layer) => layer.map((point) => point.top))))
  const y = (value: number) => pad.top + plotHeight - (value / top) * plotHeight
  const step = (width - pad.left - pad.right) / Math.max(1, options.data.length - 1)
  const x = (index: number) => pad.left + step * index
  const dashes = ["", "6 3", "2 3", "8 3 2 3", "1 2"]
  const areas = layers.flatMap((layer, at) => {
    const upper = layer.map((point, index) => `${x(index)},${y(point.top)}`)
    const lower = layer.map((point, index) => `${x(index)},${y(point.base)}`).reverse()
    return [
      h.polygon.attrs({ points: [...upper, ...lower].join(" "), fill: chartColors[at]!, "fill-opacity": options.stacked === true ? "0.55" : "0.2" }),
      h.polyline.attrs({
        points: upper.join(" "),
        fill: "none",
        stroke: chartColors[at]!,
        "stroke-width": "2",
        "stroke-dasharray": dashes[at]!,
        "stroke-linejoin": "round"
      })
    ]
  })
  const xLabels = options.data.map((point, index) =>
    axisLabel(h, { axis: "x", x: x(index), y: height - pad.bottom }).children(point.label)
  )
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: options.stacked === true ? "stacked-area" : "area",
    legend: series.map((each, at) => ({
      label: each.label,
      swatch: h.line.attrs({ x1: "0", x2: "12", y1: "6", y2: "6", stroke: chartColors[at]!, "stroke-width": "3", "stroke-dasharray": dashes[at]! })
    })),
    viewBox: `0 0 ${width} ${height}`,
    drawing: [...gridLines(h, { top, left: 0, right: width - pad.right, y, format }), ...areas, ...xLabels],
    gutters: { left: axisGutter(axisTicks(top).map(format)), bottom: 20 },
    table: {
      columns: ["", ...series.map((each) => each.label), ...(options.stacked === true ? [labels.total] : [])],
      rows: options.data.map((point) => ({
        label: point.label,
        cells: [
          ...series.map((each) => format(valueOf(point, each.key))),
          ...(options.stacked === true ? [format(series.reduce((sum, each) => sum + valueOf(point, each.key), 0))] : [])
        ]
      }))
    },
    dataLabel: options.dataLabel ?? labels.showData,
    labels: options.labels?.dataRegion === undefined ? {} : { dataRegion: options.labels.dataRegion },
    class: options.class
  })
}
