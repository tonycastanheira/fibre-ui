import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"
import { type ChartSeries, chartColors, ChartFigure, marker } from "#ui/chart"

/**
 * Several scores on axes round a centre, to compare profiles, such as two
 * products' ratings. `axes` are the measures; each series gives a value for
 * each, from zero to `max`. Points are marked with a shape per series.
 */
export const RadarChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    readonly summary: string
    readonly axes: ReadonlyArray<string>
    readonly series: ReadonlyArray<ChartSeries & { readonly values: ReadonlyArray<number> }>
    readonly max: number
    readonly format?: ((value: number) => string) | undefined
    readonly dataLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const format = options.format ?? ((value: number) => value.toLocaleString())
  const series = options.series.slice(0, chartColors.length)
  const size = 320
  const center = size / 2
  const radius = 110
  const count = Math.max(3, options.axes.length)
  const at = (index: number, share: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2
    return { x: center + Math.cos(angle) * radius * share, y: center + Math.sin(angle) * radius * share }
  }
  const ring = (share: number) =>
    h.polygon.attrs({
      points: options.axes.map((_, index) => at(index, share)).map((p) => `${p.x},${p.y}`).join(" "),
      fill: "none",
      stroke: "var(--border)"
    })
  const spokes = options.axes.flatMap((axis, index) => {
    const end = at(index, 1)
    const label = at(index, 1.16)
    return [
      h.line.attrs({ x1: String(center), y1: String(center), x2: String(end.x), y2: String(end.y), stroke: "var(--border)" }),
      h.svgText.attrs({
        x: String(label.x),
        y: String(label.y + 4),
        "text-anchor": Math.abs(label.x - center) < 4 ? "middle" : label.x > center ? "start" : "end",
        fill: "var(--muted-foreground)",
        "font-size": "11"
      }).children(axis)
    ]
  })
  const shapes = series.flatMap((each, s) => {
    const points = options.axes.map((_, index) => at(index, Math.min(1, Math.max(0, (each.values[index] ?? 0) / options.max))))
    return [
      h.polygon.attrs({ points: points.map((p) => `${p.x},${p.y}`).join(" "), fill: chartColors[s]!, "fill-opacity": "0.18", stroke: chartColors[s]!, "stroke-width": "2" }),
      ...points.map((p) => marker(h, { at: s, x: p.x, y: p.y, color: chartColors[s]! }))
    ]
  })
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: "radar",
    legend: series.map((each, s) => ({ label: each.label, swatch: marker(h, { at: s, x: 6, y: 6.5, color: chartColors[s]! }) })),
    viewBox: `-40 0 ${size + 80} ${size}`,
    drawing: [...[0.25, 0.5, 0.75, 1].map(ring), ...spokes, ...shapes],
    table: {
      columns: ["", ...series.map((each) => each.label)],
      rows: options.axes.map((axis, index) => ({ label: axis, cells: series.map((each) => format(each.values[index] ?? 0)) }))
    },
    dataLabel: options.dataLabel,
    class: cn("[&>svg]:mx-auto [&>svg]:max-w-md", options.class)
  })
}
