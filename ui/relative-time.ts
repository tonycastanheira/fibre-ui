import { Clock, Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** `long` says "3 hours ago"; `short` uses the locale's short words, such as "3 hr. ago". */
export type RelativeTimeStyle = "long" | "short"

/** A unit `Intl.RelativeTimeFormat` counts in, as `relativeTime` picks it. */
export type RelativeTimeUnit = "second" | "minute" | "hour" | "day" | "week" | "year"

const minute = 60
const hour = 60 * minute
const day = 24 * hour
const week = 7 * day
const year = 365 * day

// Each unit, its length in seconds, and the distance where the next unit up
// takes over (less half a unit, as rounding brings it): seconds under
// 1 minute, minutes under 1 hour, hours under 1 day, days under 4 weeks,
// weeks under 1 year, then years.
const steps: ReadonlyArray<{ readonly unit: RelativeTimeUnit; readonly seconds: number; readonly below: number }> = [
  { unit: "second", seconds: 1, below: minute },
  { unit: "minute", seconds: minute, below: hour },
  { unit: "hour", seconds: hour, below: day },
  { unit: "day", seconds: day, below: 4 * week },
  { unit: "week", seconds: week, below: year },
  { unit: "year", seconds: year, below: Infinity }
]

// The distance in `seconds`-long units, rounded to the nearest whole one.
// Halves round away from zero, so the past and the future read alike.
const roundedCount = (options: { readonly distance: number; readonly seconds: number }) =>
  Math.sign(options.distance) * Math.round(Math.abs(options.distance) / options.seconds)

/**
 * The unit and the count of it between `now` and `date`: negative in the
 * past, positive in the future. The count is rounded to the nearest whole
 * unit, so 2 days 20 hours is 3 days and 2 days 6 hours is 2 days. The unit
 * steps up once the count would round up to the next unit's size, so 59.6
 * minutes is 1 hour, never 60 minutes.
 */
export const relativeTimeParts = (
  options: { readonly date: Date; readonly now: Date }
): { readonly unit: RelativeTimeUnit; readonly value: number } => {
  const distance = (options.date.getTime() - options.now.getTime()) / 1000
  // A unit is kept while the distance is more than half a unit short of
  // the next unit up; from there it would round up to the next unit's size.
  const step = steps.find((each) => Math.abs(distance) < each.below - each.seconds / 2) ?? steps[steps.length - 1]!
  // `+ 0` turns `-0` into `0`.
  return { unit: step.unit, value: roundedCount({ distance, seconds: step.seconds }) + 0 }
}

/**
 * How far `date` is from `now`, in words from `Intl.RelativeTimeFormat`:
 * "3 days ago", "in 2 hours", "há 3 dias", "em 2 horas". Under half a
 * second either way it says "now". The unit follows the distance, as
 * `relativeTimeParts` picks it.
 *
 * Use it wherever a sentence needs the words, such as a label function's
 * `({ when }) => \`Saved ${when}\``.
 */
export const relativeTime = (options: {
  /** The moment to describe. */
  readonly date: Date
  /** The moment to count from. The current time when left out. */
  readonly now?: Date | undefined
  /** A BCP 47 tag such as `"pt-BR"`. The browser's when left out. */
  readonly locale?: string | undefined
  /** `long` by default. */
  readonly style?: RelativeTimeStyle | undefined
}): string => {
  const { unit, value } = relativeTimeParts({ date: options.date, now: options.now ?? new Date() })
  // "auto" only for zero, so it says "now" rather than "in 0 seconds"; for
  // every other count "auto" would say "yesterday", which a rounded count can't promise.
  return new Intl.RelativeTimeFormat(options.locale, {
    style: options.style ?? "long",
    numeric: value === 0 ? "auto" : "always"
  }).format(value, unit)
}

/** The full date and time of `date` from `Intl.DateTimeFormat`, as the tooltip shows it. */
export const relativeTimeFull = (options: { readonly date: Date; readonly locale?: string | undefined }): string =>
  new Intl.DateTimeFormat(options.locale, { dateStyle: "full", timeStyle: "short" }).format(options.date)

const timeClass = (extra: string | undefined) => cn("tabular-nums", extra)

const Message = UiSchema.TaggedEnum({ Ticked: { at: Schema.Number } })

// The later of the last tick and the time the parent drew at: a redraw with a
// new date and a newer \`now\` must not count from an older tick.
const nowOf = (options: { readonly ticked: number | null; readonly drawn: number }) =>
  options.ticked === null ? options.drawn : Math.max(options.ticked, options.drawn)

// Holds the clock's time once a minute has passed. Before that, and whenever
// the parent draws again later, it counts from `props.now`.
const Refreshing = Html.component({
  name: "RelativeTimeRefreshing",
  props: Schema.Struct({
    date: Schema.Number,
    now: Schema.Number,
    locale: Schema.optionalKey(Schema.String),
    style: Schema.optionalKey(Schema.Literals(["long", "short"])),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ now: Schema.NullOr(Schema.Number) }),
  message: Message
}).make({
  init: () => ({ now: null }),
  update: { Ticked: (_, { at }) => ({ now: at }) },
  // Runs while the component is mounted; removing it closes the Stream, so the ticks stop.
  subscriptions: () => [
    Subscription.make(
      "minute",
      Stream.tick("1 minute").pipe(
        Stream.drop(1),
        Stream.mapEffect(() => Clock.currentTimeMillis),
        Stream.map((at) => Message.Ticked({ at }))
      )
    )
  ],
  view: (h, model) => {
    const date = new Date(h.props.date)
    return h.time.class(timeClass(h.props.class)).attrs({
      datetime: date.toISOString(),
      title: relativeTimeFull({ date, locale: h.props.locale })
    }).children(
      relativeTime({ date, now: new Date(nowOf({ ticked: model.now, drawn: h.props.now })), locale: h.props.locale, style: h.props.style })
    )
  }
})

/**
 * A moment as words relative to now, such as "3 days ago" or "in 2 hours",
 * in a `<time>` element whose `datetime` holds the exact moment. Hovering it
 * shows the full date and time. It has no labels: `Intl` supplies the words
 * in `locale`.
 */
export const RelativeTime = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The moment to describe. */
    readonly date: Date
    /** The moment to count from, for tests and server rendering. The current time when left out. With `refresh`, the clock takes over after the first minute. */
    readonly now?: Date | undefined
    /** A BCP 47 tag such as `"pt-BR"`. The browser's when left out. */
    readonly locale?: string | undefined
    /** `long` ("3 hours ago") by default; `short` uses the locale's short words ("3 hr. ago"). */
    readonly style?: RelativeTimeStyle | undefined
    /** Updates the words every minute while it is on the page, and stops when it is removed. Off by default. */
    readonly refresh?: boolean | undefined
    /** With `refresh`, tells this one apart from others in the same parent. Needed only when two of them show the same `date`. */
    readonly key?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const now = options.now ?? new Date()
  if (options.refresh === true) {
    return Refreshing(h, {
      key: options.key ?? `relative-time-${options.date.getTime()}`,
      props: {
        date: options.date.getTime(),
        now: now.getTime(),
        ...(options.locale === undefined ? {} : { locale: options.locale }),
        ...(options.style === undefined ? {} : { style: options.style }),
        ...(options.class === undefined ? {} : { class: options.class })
      }
    })
  }
  return h.time.class(timeClass(options.class)).attrs({
    datetime: options.date.toISOString(),
    title: relativeTimeFull({ date: options.date, locale: options.locale })
  }).children(relativeTime({ date: options.date, now, locale: options.locale, style: options.style }))
}
