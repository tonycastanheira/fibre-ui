import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"
import { ListNavigation } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { axisGutter, axisLabel, axisTicks, chartColors, ChartFigure, type ChartLabels, chartLabels, chartNudge, gridLines, niceMax } from "#ui/chart"

/** One bar: its id and the name shown beside it. */
export type StackedBarCategory = { readonly id: string; readonly label: string }

/** One part of every bar: its name in the legend, and a value for each category, in the categories' order. */
export type StackedBarSeries = { readonly id: string; readonly label: string; readonly values: ReadonlyArray<number> }

/** Every piece of text the chart shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type StackedBarChartLabels = ChartLabels & {
  /** The table's last column: each bar's total. */
  readonly total: string
  /** The sentence under the title when `summary` is left out. `parts` is the series' names as a list, such as "Not started, In progress and Done". */
  readonly summary: (options: { readonly parts: string }) => string
  /**
   * The tooltip on a segment, and its name for a screen reader. `value` and `percent` are already
   * written for the locale; `count` is the raw number, for choosing a plural.
   */
  readonly segment: (options: {
    readonly category: string
    readonly series: string
    readonly value: string
    readonly percent: string
    readonly count: number
  }) => string
  /** Names the group of parts a keyboard moves through, such as "Course completion, parts". */
  readonly parts: (options: { readonly title: string }) => string
  /** A cell of the table: a value and its share of the bar. */
  readonly cell: (options: { readonly value: string; readonly percent: string }) => string
}

/** The English defaults. */
export const stackedBarChartLabels: StackedBarChartLabels = {
  ...chartLabels,
  total: "Total",
  summary: ({ parts }) => `Each bar is split into ${parts}.`,
  segment: ({ category, percent, series, value }) => `${category}: ${series}, ${value}, ${percent}`,
  parts: ({ title }) => `${title}, parts`,
  cell: ({ percent, value }) => `${value} (${percent})`
}

/** A box in the drawing, in viewBox units. */
type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

// A column's name in lines that fit its band, at most two, each cut short
// with "…" when it is still too long. The full name is in each part's
// tooltip and in the table. The text is 12 screen pixels at any width, so
// the room is measured for a narrow drawing, where 12 units of the band are
// about a character.
const wrapName = (options: { readonly text: string; readonly room: number }): ReadonlyArray<string> => {
  const fits = Math.max(4, Math.floor(options.room / 12))
  const words = options.text.split(/\s+/).filter((word) => word !== "")
  const lines = words.reduce<ReadonlyArray<string>>((done, word) => {
    const last = done.at(-1)
    return last !== undefined && `${last} ${word}`.length <= fits ? [...done.slice(0, -1), `${last} ${word}`] : [...done, word]
  }, [])
  const cut = (line: string) => (line.length > fits ? `${line.slice(0, fits - 1).trimEnd()}…` : line)
  const [first = "", ...rest] = lines
  const second = rest.join(" ")
  return second === "" ? [cut(first)] : [cut(first), cut(second)]
}

// One part laid over the drawing: where it is, in percent of the drawing, and its tooltip's text.
const Part = Schema.Struct({
  bar: Schema.Number,
  at: Schema.Number,
  series: Schema.String,
  category: Schema.String,
  text: Schema.String,
  left: Schema.Number,
  top: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  align: Schema.Literals(["start", "middle", "end"])
})

const PartRef = Html.ref("StackedBarChartPart", "div")

const Message = UiSchema.TaggedEnum({
  Focused: { index: Schema.Number },
  Entered: { index: Schema.Number },
  Left: {},
  Dismissed: { index: Schema.Number },
  Moved: { index: Schema.Number }
})

// Where an arrow key, Home or End moves from part `index`, or undefined for any other key.
// Along a bar goes part by part; across goes to the next bar's part of the same series, or the nearest.
const moveFrom = (options: {
  readonly parts: ReadonlyArray<typeof Part.Type>
  readonly index: number
  readonly key: string
  readonly orientation: "horizontal" | "vertical"
}): number | undefined => {
  const { index, key, parts } = options
  const last = parts.length - 1
  if (key === "Home") return 0
  if (key === "End") return last
  const part = parts[index]
  if (part === undefined) return undefined
  // Horizontal bars grow to the right and follow one another down; vertical ones grow up and follow to the right.
  const keys = options.orientation === "horizontal"
    ? { along: { next: "ArrowRight", previous: "ArrowLeft" }, across: { next: "ArrowDown", previous: "ArrowUp" } }
    : { along: { next: "ArrowUp", previous: "ArrowDown" }, across: { next: "ArrowRight", previous: "ArrowLeft" } }
  const direction = (pair: { readonly next: string; readonly previous: string }) => (key === pair.next ? 1 : key === pair.previous ? -1 : 0)
  const along = direction(keys.along)
  const across = direction(keys.across)
  if (along !== 0) {
    const mine = parts.flatMap((each, at) => (each.bar === part.bar ? [at] : []))
    return mine[ListNavigation.step(mine.indexOf(index), mine.length - 1, along, "none")]
  }
  if (across === 0) return undefined
  const bars = [...new Set(parts.map((each) => each.bar))]
  const bar = bars[ListNavigation.step(bars.indexOf(part.bar), bars.length - 1, across, "none")]
  const theirs = parts.flatMap((each, at) => (each.bar === bar ? [at] : []))
  return theirs.reduce((best, at) => (Math.abs(parts[at]!.at - part.at) < Math.abs(parts[best]!.at - part.at) ? at : best), theirs[0]!)
}

// The parts again, as HTML laid over the drawing in the same grid cell, outside the drawing's `img`,
// whose children a screen reader never reaches. It is one Tab stop: the arrow keys, Home and End move
// between parts. Each part is named with its tooltip's text, shown on hover, focus or tap. It keeps two
// things of its own: the part that takes Tab, and the parts whose tooltip Escape hid, until focus or
// the pointer moves to another part.
const Parts = Html.component({
  name: "StackedBarChartParts",
  props: Schema.Struct({
    id: Schema.String,
    name: Schema.String,
    orientation: Schema.Literals(["horizontal", "vertical"]),
    parts: Schema.Array(Part),
    // The drawing's gutters, in screen pixels, so the parts lie over its plot.
    gutters: Schema.Struct({ left: Schema.Number, bottom: Schema.Number })
  }),
  model: Schema.Struct({ active: Schema.Number, hovered: Schema.NullOr(Schema.Number), dismissed: Schema.Array(Schema.Number) }),
  message: Message
}).make({
  init: () => ({ active: 0, hovered: null, dismissed: [] }),
  update: {
    Focused: ($, { index }) => $.evolve({ active: index, dismissed: $.model.dismissed.includes(index) ? $.model.dismissed : [] }),
    Entered: ($, { index }) => $.evolve({ hovered: index, dismissed: $.model.dismissed.includes(index) ? $.model.dismissed : [] }),
    Left: ($) => $.evolve({ hovered: null }),
    Dismissed: ($, { index }) => $.evolve({ dismissed: $.model.dismissed.includes(index) ? $.model.dismissed : [...$.model.dismissed, index] }),
    Moved: ($, { index }) =>
      $.set({ ...$.model, active: index, dismissed: [] }).run(HtmlCommand.Focus.make({ ref: PartRef.at(`${$.props.id}-${index}`) }).pipe(Command.asNoop))
  },
  // Escape hides a tooltip the pointer shows, wherever focus is.
  subscriptions: ({ model }) => [
    model.hovered !== null && !model.dismissed.includes(model.hovered) &&
    HtmlSubscription.onDocument("keydown", ({ key }) => (key === "Escape" && model.hovered !== null ? Message.Dismissed({ index: model.hovered }) : undefined))
  ],
  view: (h, model) => {
    const { gutters, id, orientation, parts } = h.props
    const active = Math.min(model.active, Math.max(0, parts.length - 1))
    return h.div
      .class("pointer-events-none relative col-start-1 row-start-3")
      .attrs({ role: "group", "aria-label": h.props.name, "data-segments": "" })
      .style({ marginLeft: `${gutters.left}px`, marginBottom: `${gutters.bottom}px` })
      .children(
        ...parts.map((part, index) =>
          h.div
            // By place: ids joined with "-" can clash, such as "a-b" + "c" and "a" + "b-c".
            .key(String(index))
            .ref(PartRef.at(`${id}-${index}`))
            .class(
              "group pointer-events-auto absolute rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card"
            )
            .attrs({
              tabindex: index === active ? "0" : "-1",
              role: "img",
              "aria-label": part.text,
              "data-series": part.series,
              "data-category": part.category
            })
            .style({ left: `${part.left}%`, top: `${part.top}%`, width: `${part.width}%`, height: `${part.height}%` })
            .on("focus", () => Message.Focused({ index }))
            .on("pointerenter", () => Message.Entered({ index }))
            .on("pointerleave", () => Message.Left())
            .on(
              "keydown",
              ({ alt, composing, ctrl, key, meta, shift }) => {
                if (alt || ctrl || meta || shift || composing) return undefined
                if (key === "Escape") return model.dismissed.includes(index) ? undefined : Message.Dismissed({ index })
                const to = moveFrom({ parts, index, key, orientation })
                return to === undefined || to === index ? undefined : Message.Moved({ index: to })
              },
              { preventDefault: true }
            )
            .children(
              model.dismissed.includes(index)
                ? ""
                : h.span
                  .class(
                    cn(
                      "invisible absolute bottom-full z-10 mb-1.5 w-max max-w-[min(16rem,80vw)] rounded-md bg-primary px-2 py-1 text-xs text-pretty text-primary-foreground opacity-0 shadow-md",
                      "transition-opacity duration-(--duration-fast) motion-reduce:transition-none",
                      "group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100",
                      // Kept inside the chart near either edge.
                      part.align === "start" ? "left-0" : part.align === "end" ? "right-0" : "left-1/2 -translate-x-1/2"
                    )
                  )
                  .attr("aria-hidden", "true")
                  .children(part.text)
            )
        )
      )
  }
})

/**
 * Bars split into parts, such as completion per course split into Not
 * started, In progress and Done. Horizontal by default, so long names fit;
 * `percent` draws every bar to 100%. Each part takes the next of the theme's
 * chart colours. Hovering, focusing or tapping a part shows its name, value
 * and share in a tooltip, which Escape hides. The parts are one Tab stop:
 * the arrow keys, Home and End move between them. The same numbers are in a
 * table under "Show data". The frame, legend and table are `ChartFigure`'s.
 */
export const StackedBarChart = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The chart's name, shown at the top and read with the drawing. Give each chart on a page its own. */
    readonly label: string
    /** One sentence on what the chart shows. `labels.summary` with the series' names when left out. */
    readonly summary?: string | undefined
    /** The bars, in order. */
    readonly categories: ReadonlyArray<StackedBarCategory>
    /** The parts of each bar, stacked in this order. Up to five; more are left out. A missing or negative value counts as zero. */
    readonly series: ReadonlyArray<StackedBarSeries>
    /** `horizontal` (the default) puts the bars in rows, each name above its bar; `vertical` puts them side by side. */
    readonly orientation?: "horizontal" | "vertical" | undefined
    /** Draws each bar to 100%, so the parts show as shares. The tooltip and table give the values either way. */
    readonly percent?: boolean | undefined
    /** A BCP 47 tag such as "pt-BR", for writing numbers and shares with `Intl.NumberFormat`. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording for the chart's text, such as a translation. See `StackedBarChartLabels`. */
    readonly labels?: Partial<StackedBarChartLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...stackedBarChartLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const percents = new Intl.NumberFormat(options.locale, { style: "percent", maximumFractionDigits: 0 })
  const series = options.series.slice(0, chartColors.length)
  const horizontal = options.orientation !== "vertical"
  const isPercent = options.percent === true
  const valueOf = (each: StackedBarSeries, index: number) => Math.max(0, each.values[index] ?? 0)
  const totals = options.categories.map((_, index) => series.reduce((sum, each) => sum + valueOf(each, index), 0))
  const shareOf = (value: number, index: number) => (totals[index] === 0 ? 0 : value / totals[index]!)
  // Rounded to a whole percent first, as `donut-chart` does, so 12.5% reads 13% in every locale.
  const percentText = (share: number) => percents.format(Math.round(share * 100) / 100)
  const top = isPercent ? 1 : niceMax(Math.max(0, ...totals))
  const tickText = (tick: number) => (isPercent ? percents.format(tick) : numbers.format(tick))
  // Each part's place along its bar, from zero up to the bar's total, in the bar's own units.
  const segments = options.categories.flatMap((category, index) =>
    series.map((each, at) => {
      const value = valueOf(each, index)
      const base = series.slice(0, at).reduce((sum, below) => sum + valueOf(below, index), 0)
      const scale = isPercent ? (totals[index] === 0 ? 0 : 1 / totals[index]!) : 1
      return { category, index, each, at, value, start: base * scale, end: (base + value) * scale }
    })
  )
  const width = 640
  const layout = horizontal
    ? (() => {
      // The tick labels sit in the bottom gutter, outside the viewBox.
      const pad = { top: 4, right: 24, bottom: 4, left: 16 }
      const barTop = 32
      // Each row: the name on a line of its own, then the bar under it, so long names have the full width.
      // The name is 12 screen pixels tall at any width, so the bar starts low enough in its row to leave
      // room for it on a phone, where a unit is under half a pixel.
      const row = 64
      const height = pad.top + row * Math.max(1, options.categories.length) + pad.bottom
      const plot = width - pad.left - pad.right
      const x = (value: number) => pad.left + (value / top) * plot
      const box = (index: number, start: number, end: number): Box => ({
        x: x(start),
        y: pad.top + row * index + barTop,
        width: Math.max(0, x(end) - x(start)),
        height: 22
      })
      const axis = axisTicks(top).map((tick) =>
        h.g.children(
          h.line.attrs({ x1: String(x(tick)), x2: String(x(tick)), y1: String(pad.top), y2: String(height - pad.bottom), stroke: "var(--border)", "stroke-width": "1" }),
          axisLabel(h, { axis: "x", x: x(tick), y: height - pad.bottom }).children(tickText(tick))
        )
      )
      const names = options.categories.map((category, index) =>
        // Sitting on the bar, 3 screen pixels above it.
        h.svgText
          .attrs({ x: String(pad.left), y: String(pad.top + row * index + barTop), "dominant-baseline": "text-after-edge", fill: "var(--foreground)" })
          .style({ translate: chartNudge({ y: -3 }) })
          .children(category.label)
      )
      return { height, box, axis, names, gutters: { left: 0, bottom: 20 } }
    })()
    : (() => {
      // The value labels and the names sit in the gutters, outside the viewBox.
      const pad = { top: 12, right: 12, left: 0 }
      const band = (width - pad.left - pad.right) / Math.max(1, options.categories.length)
      // A name wider than its bar's band wraps, so neighbours never overlap.
      const lines = options.categories.map((category) => wrapName({ text: category.label, room: band }))
      const plotHeight = 200
      const height = pad.top + plotHeight
      const y = (value: number) => pad.top + plotHeight - (value / top) * plotHeight
      const center = (index: number) => pad.left + band * index + band / 2
      const barWidth = Math.min(64, band * 0.6)
      const box = (index: number, start: number, end: number): Box => ({
        x: center(index) - barWidth / 2,
        y: y(end),
        width: barWidth,
        height: Math.max(0, y(start) - y(end))
      })
      const axis = gridLines(h, { top, left: pad.left, right: width - pad.right, y, format: tickText })
      const names = lines.map((name, index) =>
        axisLabel(h, { axis: "x", x: center(index), y: pad.top + plotHeight })
          .children(...name.map((line, at) => h.tspan.attrs({ x: String(center(index)), dy: at === 0 ? "0" : "1.2em" }).children(line)))
      )
      // A line for each name's line, 12px text with 1.2em between lines, under a 5px gap.
      const nameLines = Math.max(1, ...lines.map((each) => each.length))
      return { height, box, axis, names, gutters: { left: axisGutter(axisTicks(top).map(tickText)), bottom: Math.ceil(5 + 12 + (nameLines - 1) * 14.4 + 3) } }
    })()
  const drawn = segments.filter((segment) => segment.value > 0).map((segment) => ({ ...segment, box: layout.box(segment.index, segment.start, segment.end) }))
  const rects = drawn.map((segment) =>
    h.rect.attrs({
      x: String(segment.box.x),
      y: String(segment.box.y),
      width: String(segment.box.width),
      height: String(segment.box.height),
      fill: chartColors[segment.at]!,
      // A thin line in the card colour between parts, so neighbours read as two.
      stroke: "var(--card)",
      "stroke-width": "1"
    })
  )
  const percentOf = (part: number, whole: number) => (part / whole) * 100
  const overlay = Parts(h, {
    key: `stacked-bar-chart-${options.label}`,
    props: {
      id: options.label,
      name: labels.parts({ title: options.label }),
      orientation: horizontal ? "horizontal" : "vertical",
      gutters: layout.gutters,
      parts: drawn.map((segment): typeof Part.Type => {
        const middle = (segment.box.x + segment.box.width / 2) / width
        return {
          bar: segment.index,
          at: segment.at,
          series: segment.each.id,
          category: segment.category.id,
          text: labels.segment({
            category: segment.category.label,
            series: segment.each.label,
            value: numbers.format(segment.value),
            percent: percentText(shareOf(segment.value, segment.index)),
            count: segment.value
          }),
          left: percentOf(segment.box.x, width),
          top: percentOf(segment.box.y, layout.height),
          width: percentOf(segment.box.width, width),
          height: percentOf(segment.box.height, layout.height),
          align: middle < 0.25 ? "start" : middle > 0.75 ? "end" : "middle"
        }
      })
    }
  })
  const parts = new Intl.ListFormat(options.locale, { type: "conjunction" }).format(series.map((each) => each.label))
  return ChartFigure(h, {
    title: options.label,
    summary: options.summary ?? labels.summary({ parts }),
    kind: horizontal ? "stacked-bar" : "stacked-column",
    legend: series.map((each, at) => ({ label: each.label, swatch: h.rect.attrs({ width: "12", height: "12", rx: "2", fill: chartColors[at]! }) })),
    viewBox: `0 0 ${width} ${layout.height}`,
    drawing: [...layout.axis, ...rects, ...layout.names],
    gutters: layout.gutters,
    below: series.length === 0 ? undefined : overlay,
    table: {
      columns: ["", ...series.map((each) => each.label), labels.total],
      rows: options.categories.map((category, index) => ({
        label: category.label,
        cells: [
          ...series.map((each) => {
            const value = valueOf(each, index)
            return labels.cell({ value: numbers.format(value), percent: percentText(shareOf(value, index)) })
          }),
          numbers.format(totals[index]!)
        ]
      }))
    },
    labels,
    // The drawing is placed in the same cell as the parts laid over it: row 3, under the caption and the legend.
    // It fills its container: the figure is a size container, so in a box
    // that shrinks to fit, such as a flex row, it would have no width at all.
    class: cn("w-full", series.length > 0 && "[&>svg]:col-start-1 [&>svg]:row-start-3", options.class)
  })
}
