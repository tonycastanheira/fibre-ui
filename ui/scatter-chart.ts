import type { Html } from "effect/ui/html"
import { axisGutter, axisLabel, type ChartLabels, axisTicks, chartColors, ChartFigure, marker, niceMax } from "#ui/chart"

/** One dot: its name, where it sits, and which group it belongs to (the first group by default). */
export interface ScatterPoint {
  readonly label: string
  readonly x: number
  readonly y: number
  readonly group?: string | undefined
}

/** The words a scatter chart shows. English by default. */
export type ScatterChartLabels = {
  /** The control that opens the table. */
  readonly showData: string
  /** The table's column of group names. */
  readonly group: string
}

/** The English words of `ScatterChart`. */
export const scatterChartLabels: ScatterChartLabels = { showData: "Show data", group: "Group" }

/**
 * Points on two axes, to show how two numbers move together. Each group gets
 * a colour and a shape, and every point is a row in the "Show data" table.
 * Values from zero up.
 */
export const ScatterChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Shown above the chart, and the first part of its name for a screen reader. */
    readonly title: string
    /** One sentence on what the chart shows, such as how the two numbers move together. Shown under the title and read out after it. */
    readonly summary: string
    /** The dots. Groups are taken in the order they first appear. The first five get a colour each; points in later groups take the first group's. */
    readonly points: ReadonlyArray<ScatterPoint>
    /** Names the horizontal axis, with its unit, such as "Weight (kB)". Also a table column. */
    readonly xLabel: string
    /** Names the vertical axis, with its unit. Also a table column. */
    readonly yLabel: string
    /** Writes a number for the axes and the table. `Intl.NumberFormat` in `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The language and region numbers are written for, such as "pt-BR". The browser's own by default. */
    readonly locale?: string | undefined
    /** The drawing's height in SVG units against a width of 640. 276 by default. */
    readonly height?: number | undefined
    /** The words that open the table. `labels.showData` by default. */
    readonly dataLabel?: string | undefined
    /** Its words, for another language. Any left out stay English; see `scatterChartLabels`. */
    readonly labels?: (Partial<ScatterChartLabels> & Partial<Pick<ChartLabels, "dataRegion">>) | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...scatterChartLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const groups = [...new Set(options.points.map((point) => point.group ?? ""))].slice(0, chartColors.length)
  const width = 640
  const height = options.height ?? 276
  // The tick labels sit in the figure's gutters, outside the viewBox, and the
  // axes' names over and under the drawing; the margins keep the edge dots whole.
  const pad = { top: 12, right: 16, bottom: 12, left: 12 }
  const right = niceMax(Math.max(0, ...options.points.map((point) => point.x)))
  const top = niceMax(Math.max(0, ...options.points.map((point) => point.y)))
  const x = (value: number) => pad.left + (Math.max(0, value) / right) * (width - pad.left - pad.right)
  const y = (value: number) => height - pad.bottom - (Math.max(0, value) / top) * (height - pad.top - pad.bottom)
  const axes = [
    ...axisTicks(top).map((tick) =>
      h.g.children(
        h.line.attrs({ x1: String(pad.left), x2: String(width - pad.right), y1: String(y(tick)), y2: String(y(tick)), stroke: "var(--border)" }),
        axisLabel(h, { axis: "y", x: pad.left, y: y(tick) }).children(format(tick))
      )
    ),
    ...axisTicks(right).map((tick) =>
      axisLabel(h, { axis: "x", x: x(tick), y: height - pad.bottom }).children(format(tick))
    )
  ]
  const dots = options.points.map((point) => {
    const at = Math.max(0, groups.indexOf(point.group ?? ""))
    return marker(h, { at, x: x(point.x), y: y(point.y), color: chartColors[at]! })
  })
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: "scatter",
    // Each legend entry keeps its group's index in `groups`, the one its dots use, so an
    // ungrouped first point doesn't shift every colour and shape by one.
    legend: groups.flatMap((group, at) =>
      group === "" ? [] : [{ label: group, swatch: marker(h, { at, x: 6, y: 6.5, color: chartColors[at]! }) }]
    ),
    viewBox: `0 0 ${width} ${height}`,
    drawing: [...axes, ...dots],
    gutters: { left: axisGutter(axisTicks(top).map(format)), bottom: 20 },
    // The axes' names, outside the drawing so they never crowd its tick labels. Hidden from
    // screen readers, which hear them as the table's column headers.
    above: h.div.class("text-xs text-muted-foreground").attr("aria-hidden", "true").children(options.yLabel),
    below: h.div.class("text-center text-xs text-muted-foreground").attr("aria-hidden", "true").children(options.xLabel),
    table: {
      columns: ["", ...(groups.some((group) => group !== "") ? [labels.group] : []), options.xLabel, options.yLabel],
      rows: options.points.map((point) => ({
        label: point.label,
        cells: [...(groups.some((group) => group !== "") ? [point.group ?? ""] : []), format(point.x), format(point.y)]
      }))
    },
    dataLabel: options.dataLabel ?? labels.showData,
    labels: options.labels?.dataRegion === undefined ? {} : { dataRegion: options.labels.dataRegion },
    class: options.class
  })
}
