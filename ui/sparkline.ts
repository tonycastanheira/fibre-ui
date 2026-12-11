import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A tiny chart of a series, to sit beside a number: a line, or bars. It is
 * an image with a name that says what it shows in words, worked out from the
 * series ("Signups: from 12 to 30, highest 34") unless `summary` says it.
 */
export const Sparkline = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly values: ReadonlyArray<number>
    readonly kind?: "line" | "bars" | undefined
    readonly summary?: string | undefined
    readonly width?: number | undefined
    readonly height?: number | undefined
    readonly color?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const width = options.width ?? 96
  const height = options.height ?? 28
  const values = options.values
  const low = Math.min(0, ...values)
  const high = Math.max(...values, low + 1)
  const y = (value: number) => height - 2 - ((value - low) / (high - low)) * (height - 4)
  const step = values.length > 1 ? width / (values.length - 1) : 0
  const first = values[0]
  const last = values[values.length - 1]
  const summary = options.summary ??
    (first === undefined || last === undefined ? "No data" : `from ${first} to ${last}, highest ${Math.max(...values)}`)
  const color = options.color ?? "var(--chart-1)"
  return h.svg
    .class(cn("inline-block shrink-0 overflow-visible", options.class))
    .attrs({ viewBox: `0 0 ${width} ${height}`, width: String(width), height: String(height), role: "img", "aria-label": `${options.label}: ${summary}` })
    .children(
      options.kind === "bars"
        ? h.g.children(
          ...values.map((value, index) => {
            const barWidth = Math.max(1, width / values.length - 2)
            const top = y(Math.max(value, 0))
            return h.rect.key(String(index)).attrs({
              x: String(index * (width / values.length) + 1),
              y: String(top),
              width: String(barWidth),
              height: String(Math.max(1, y(Math.min(value, 0)) - top)),
              rx: "1",
              fill: color
            })
          })
        )
        : h.g.children(
          h.polyline.attrs({
            points: values.map((value, index) => `${index * step},${y(value)}`).join(" "),
            fill: "none",
            stroke: color,
            "stroke-width": "1.75",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          }),
          last === undefined ? h.g : h.circle.attrs({ cx: String((values.length - 1) * step), cy: String(y(last)), r: "2.25", fill: color })
        )
    )
}
