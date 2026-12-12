import type { Html } from "effect/ui/html"
import { type ChartLabels, ChartFigure } from "#ui/chart"

/** A day's count: the date as `YYYY-MM-DD`, and how many. */
export interface DayCount {
  readonly date: string
  readonly value: number
}

/** Every piece of text the heatmap shows. Pass your own to translate it. */
export type CalendarHeatmapLabels = {
  /** Before the key to the shades, under the grid. */
  readonly less: string
  /** After the key to the shades, under the grid. */
  readonly more: string
  /** The control that opens the table. */
  readonly showData: string
  /** The table's column of each month's total. */
  readonly total: string
  /** The table's column of each month's busiest day. */
  readonly busiestDay: string
  /** A busiest day's cell, such as "14 Mar (9)". `date` and `count` are already formatted. */
  readonly busiest: (options: { readonly date: string; readonly count: string }) => string
}

/** The English defaults. */
export const calendarHeatmapLabels: CalendarHeatmapLabels = {
  less: "Less",
  more: "More",
  showData: "Show data",
  total: "Total",
  busiestDay: "Busiest day",
  busiest: ({ count, date }) => `${date} (${count})`
}

const day = 24 * 60 * 60 * 1000
const parse = (date: string) => Date.parse(`${date}T00:00:00Z`)
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)

/**
 * A year (or any run of days) as a grid of squares, one per day, a week to a
 * column, shaded by count, like a contributions graph. One image to a screen
 * reader, named by the title and summary; "Show data" gives each month's
 * total and its busiest day. A key under the grid runs from "Less" to "More". Weeks start on Monday unless `weekStartsOn: 0`.
 */
export const CalendarHeatmap = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Shown above the grid, and the first part of its name for a screen reader. */
    readonly title: string
    /** One sentence on what the grid shows, such as the busy and quiet spells. Shown under the title and read out after it. */
    readonly summary: string
    /** A count for each day that has one. Days left out count as zero. */
    readonly days: ReadonlyArray<DayCount>
    /** The first day shown, `YYYY-MM-DD`. The earliest of `days` by default. */
    readonly from?: string | undefined
    /** The last day shown, `YYYY-MM-DD`. The latest of `days` by default. */
    readonly to?: string | undefined
    /** `1` starts each column on Monday, `0` on Sunday. 1 by default. */
    readonly weekStartsOn?: 0 | 1 | undefined
    /** The locale for month and weekday names and numbers, such as "en-GB". The browser's by default. */
    readonly locale?: string | undefined
    /** Writes a count for the table. `Intl.NumberFormat` in `locale` by default. */
    readonly format?: ((value: number) => string) | undefined
    /** The word before the key to the shades, under the grid. `labels.less` ("Less") by default. */
    readonly lessLabel?: string | undefined
    /** The word after the key to the shades, under the grid. `labels.more` ("More") by default. */
    readonly moreLabel?: string | undefined
    /** The words that open the table. `labels.showData` ("Show data") by default. */
    readonly dataLabel?: string | undefined
    /** Your own wording for every piece of text, such as a translation. `lessLabel`, `moreLabel` and `dataLabel` win over it. */
    readonly labels?: (Partial<CalendarHeatmapLabels> & Partial<Pick<ChartLabels, "dataRegion" | "drawingRegion">>) | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...calendarHeatmapLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const format = options.format ?? ((value: number) => numbers.format(value))
  const counts = new Map(options.days.map((each) => [each.date, each.value]))
  const sorted = [...counts.keys()].sort()
  const from = parse(options.from ?? sorted[0] ?? iso(Date.now()))
  const to = parse(options.to ?? sorted[sorted.length - 1] ?? iso(Date.now()))
  const weekStart = options.weekStartsOn ?? 1
  const offset = (new Date(from).getUTCDay() - weekStart + 7) % 7
  const total = Math.max(0, Math.round((to - from) / day)) + 1
  const dates = Array.from({ length: total }, (_, index) => from + index * day)
  const high = Math.max(1, ...dates.map((time) => counts.get(iso(time)) ?? 0))
  const level = (value: number) => (value <= 0 ? 0 : Math.min(4, Math.ceil((value / high) * 4)))
  const shade = (step: number) => (step === 0 ? "var(--muted)" : `color-mix(in oklab, var(--chart-1) ${[0, 30, 55, 78, 100][step]}%, var(--card))`)
  const cell = 11
  const gap = 3
  const left = 28
  const top = 16
  const weeks = Math.ceil((offset + total) / 7)
  const monthName = (time: number) => new Date(time).toLocaleDateString(options.locale, { month: "short", timeZone: "UTC" })
  const squares = dates.map((time, index) => {
    const slot = index + offset
    const value = counts.get(iso(time)) ?? 0
    return h.rect.attrs({
      x: String(left + Math.floor(slot / 7) * (cell + gap)),
      y: String(top + (slot % 7) * (cell + gap)),
      width: String(cell),
      height: String(cell),
      rx: "2",
      fill: shade(level(value))
    })
  })
  const months = dates
    .map((time, index) => ({ time, index }))
    .filter(({ time, index }) => index === 0 || new Date(time).getUTCDate() === 1)
    .map(({ time, index }) =>
      h.svgText.attrs({ x: String(left + Math.floor((index + offset) / 7) * (cell + gap)), y: "10", fill: "var(--muted-foreground)", "font-size": "10" })
        .children(monthName(time))
    )
  const weekdays = [1, 3, 5].map((row) =>
    h.svgText.attrs({ x: "0", y: String(top + row * (cell + gap) + 9), fill: "var(--muted-foreground)", "font-size": "10" }).children(
      new Date(Date.UTC(2024, 0, 7 + ((row + weekStart) % 7))).toLocaleDateString(options.locale, { weekday: "short", timeZone: "UTC" })
    )
  )
  const byMonth = dates.reduce<ReadonlyArray<{ readonly key: string; readonly label: string; readonly total: number; readonly best: number; readonly bestDay: string }>>(
    (acc, time) => {
      const key = iso(time).slice(0, 7)
      const value = counts.get(iso(time)) ?? 0
      const last = acc[acc.length - 1]
      const label = new Date(time).toLocaleDateString(options.locale, { month: "long", year: "numeric", timeZone: "UTC" })
      return last !== undefined && last.key === key
        ? [...acc.slice(0, -1), { ...last, total: last.total + value, ...(value > last.best ? { best: value, bestDay: iso(time) } : {}) }]
        : [...acc, { key, label, total: value, best: value, bestDay: iso(time) }]
    },
    []
  )
  const width = left + weeks * (cell + gap)
  return ChartFigure(h, {
    title: options.title,
    summary: options.summary,
    kind: "calendar-heatmap",
    viewBox: `0 0 ${width} ${top + 7 * (cell + gap)}`,
    // Never drawn smaller than its own size, a pixel to a unit, so the
    // squares stay 11px and the labels fit beside them; on a narrow screen
    // a long run of days scrolls sideways.
    minWidth: width,
    drawing: [...months, ...weekdays, ...squares],
    // The key to the shades, from none to the busiest day. Hidden from screen readers, which get the table.
    below: h.div.class("flex items-center gap-1 text-xs text-muted-foreground").attr("aria-hidden", "true").children(
      h.span.class("me-1").children(options.lessLabel ?? labels.less),
      ...[0, 1, 2, 3, 4].map((step) => h.span.class("size-2.5 rounded-xs").style({ background: shade(step) })),
      h.span.class("ms-1").children(options.moreLabel ?? labels.more)
    ),
    table: {
      columns: ["", labels.total, labels.busiestDay],
      rows: byMonth.map((month) => ({
        label: month.label,
        cells: [
          format(month.total),
          month.best === 0
            ? ""
            : labels.busiest({
              date: new Date(parse(month.bestDay)).toLocaleDateString(options.locale, { day: "numeric", month: "short", timeZone: "UTC" }),
              count: format(month.best)
            })
        ]
      }))
    },
    dataLabel: options.dataLabel ?? labels.showData,
    labels: {
      ...(options.labels?.dataRegion === undefined ? {} : { dataRegion: options.labels.dataRegion }),
      ...(options.labels?.drawingRegion === undefined ? {} : { drawingRegion: options.labels.drawingRegion })
    },
    class: options.class
  })
}
