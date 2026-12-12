import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { DateField, Popover, RangeCalendar } from "effect/ui/kit"
import { CalendarRange, Check } from "lucide"
import { cn } from "#lib/cn"
import { Button, buttonVariants } from "#ui/button"
import { CalendarHeading } from "#ui/calendar"
import { type DateFieldLabels, dateFieldLabels, DateFieldInput } from "#ui/date-field"
import { Icon } from "#ui/icon"
import { PopoverFooter, PopoverPopup, PopoverPositioner, PopoverTitle } from "#ui/popover"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"

/**
 * Every piece of text the picker shows or says to a screen reader. Pass any
 * of them as `labels` to translate them. Month and weekday names, and the
 * range on the button, come from `locale`.
 */
export type DateRangePickerLabels = DateFieldLabels & {
  /** The button's name: the picker's `label` and the range as the button shows it. */
  readonly trigger: (options: { readonly label: string; readonly range: string }) => string
  /** The button's text while no range is set. */
  readonly empty: string
  /** Names the group of preset buttons. */
  readonly presets: string
  readonly last7Days: string
  readonly last30Days: string
  readonly thisMonth: string
  readonly lastMonth: string
  readonly thisYear: string
  /** Labels the typed first day. */
  readonly start: string
  /** Labels the typed last day. */
  readonly end: string
  readonly apply: string
  readonly cancel: string
  /** Names the calendar's button for the month before. */
  readonly previousMonth: string
  /** Names the calendar's button for the month after. */
  readonly nextMonth: string
}

/** The English defaults. */
export const dateRangePickerLabels: DateRangePickerLabels = {
  ...dateFieldLabels,
  trigger: ({ label, range }) => `${label}: ${range}`,
  empty: "Any dates",
  presets: "Quick ranges",
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
  thisYear: "This year",
  start: "Start date",
  end: "End date",
  apply: "Apply",
  cancel: "Cancel",
  previousMonth: "Previous month",
  nextMonth: "Next month"
}

/** A range of whole days, first and last included. Only each `Date`'s day in the browser's time zone counts. */
export type DateRange = { readonly start: Date; readonly end: Date }

/** A button in the popover's preset list that fills in a range in one press. */
export type DateRangePreset = {
  /** Unique among the presets. */
  readonly id: string
  /** The button's text, such as "Last 7 days". */
  readonly label: string
  /** The range it fills in. */
  readonly range: DateRange
}

/**
 * The default presets, counted from `now`'s day: the last 7 and the last 30
 * days, each ending today; this month and this year, from their first day to
 * today; and last month, whole.
 */
export const dateRangePresets = (options: {
  /** The current moment. Its day in the browser's time zone is "today". */
  readonly now: Date
  /** The presets' names, such as a translation. See `DateRangePickerLabels`. */
  readonly labels?: Partial<DateRangePickerLabels> | undefined
}): ReadonlyArray<DateRangePreset> => {
  const labels = { ...dateRangePickerLabels, ...options.labels }
  const year = options.now.getFullYear()
  const month = options.now.getMonth()
  const day = options.now.getDate()
  // `Date` rolls a day or month below 1 back into the one before.
  const today = new Date(year, month, day)
  return [
    { id: "last-7-days", label: labels.last7Days, range: { start: new Date(year, month, day - 6), end: today } },
    { id: "last-30-days", label: labels.last30Days, range: { start: new Date(year, month, day - 29), end: today } },
    { id: "this-month", label: labels.thisMonth, range: { start: new Date(year, month, 1), end: today } },
    { id: "last-month", label: labels.lastMonth, range: { start: new Date(year, month - 1, 1), end: new Date(year, month, 0) } },
    { id: "this-year", label: labels.thisYear, range: { start: new Date(year, 0, 1), end: today } }
  ]
}

/**
 * The range as the button shows it, such as "1–30 Nov 2026", written by
 * `Intl.DateTimeFormat`'s `formatRange` for `locale`. A one-day range shows
 * that day.
 */
export const formatDateRange = (options: {
  /** The range to write. */
  readonly range: DateRange
  /** A BCP 47 tag such as `"pt-BR"`. The browser's when left out. */
  readonly locale?: string | undefined
}): string =>
  new Intl.DateTimeFormat(options.locale, { day: "numeric", month: "short", year: "numeric" })
    .formatRange(options.range.start, options.range.end)

// The kit counts days as midnight UTC; the app's `Date`s count the day in the
// browser's time zone. These move a day between the two without shifting it.
const dayOf = (date: Date): DateTime.Utc => DateTime.makeUnsafe(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))

const dateOf = (day: DateTime.Utc): Date => {
  const utc = DateTime.toDateUtc(day)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

const Day = Schema.DateTimeUtc
const Range = Schema.Struct({ start: Day, end: Day })
type Range = typeof Range.Type

const sameRange = (a: Range, b: Range) =>
  a.start.epochMilliseconds === b.start.epochMilliseconds && a.end.epochMilliseconds === b.end.epochMilliseconds

const ordered = (range: Range): Range =>
  range.start.epochMilliseconds <= range.end.epochMilliseconds ? range : { start: range.end, end: range.start }

// Labels hold a function, which a Schema can't describe: this checks only their shape.
const Labels = Schema.declare((input: unknown): input is DateRangePickerLabels => typeof input === "object" && input !== null)

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Applied: {},
  Picked: { start: Day, end: Day },
  Typed: { end: Schema.Literals(["start", "end"]), date: Schema.NullOr(Day) },
  Moved: { month: Day },
  Widened: { wide: Schema.Boolean }
})

const Events = UiSchema.TaggedEnum({
  Changed: { start: Day, end: Day }
})

// The picker keeps what is the popover's business: whether it is open, the
// range being chosen, the month in view, and whether there is room for two
// months. The app keeps only the applied range.
const Component = Html.component({
  name: "DateRangePicker",
  props: Schema.Struct({
    id: Schema.String,
    label: Schema.String,
    value: Schema.NullOr(Range),
    presets: Schema.Array(Schema.Struct({ id: Schema.String, label: Schema.String, start: Day, end: Day })),
    today: Day,
    min: Schema.optionalKey(Day),
    max: Schema.optionalKey(Day),
    locale: Schema.optionalKey(Schema.String),
    labels: Labels,
    defaultOpen: Schema.Boolean,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    start: Schema.NullOr(Day),
    end: Schema.NullOr(Day),
    month: Day,
    wide: Schema.Boolean
  }),
  message: Message,
  events: Events
}).make({
  init: ({ props }) => ({
    open: props.defaultOpen,
    start: props.value?.start ?? null,
    end: props.value?.end ?? null,
    month: DateTime.startOf(props.value?.start ?? props.today, "month"),
    // The server can't measure the screen: two months until the browser says otherwise.
    wide: true
  }),
  update: {
    // Opening starts from the applied range, so whatever was left unapplied is gone.
    Opened: ($) =>
      $.evolve({
        open: true,
        start: $.props.value?.start ?? null,
        end: $.props.value?.end ?? null,
        month: DateTime.startOf($.props.value?.start ?? $.props.today, "month")
      }),
    Closed: ($) => $.evolve({ open: false }),
    Applied: ($) => {
      const { end, start } = $.model
      return start === null || end === null ? $.model : $.evolve({ open: false }).emit(Events.Changed({ start, end }))
    },
    Picked: ($, { end, start }) => $.evolve({ start, end, month: DateTime.startOf(start, "month") }),
    // A typed day outside `min` and `max` is ignored, and the field shows the
    // day it had. A first day after the last swaps them.
    Typed: ($, { date, end }) => {
      const { max, min } = $.props
      if (
        date !== null &&
        ((min !== undefined && DateTime.isLessThan(date, min)) || (max !== undefined && DateTime.isGreaterThan(date, max)))
      ) {
        return $.model
      }
      const next = end === "start" ? { start: date, end: $.model.end } : { start: $.model.start, end: date }
      const range = next.start !== null && next.end !== null ? ordered({ start: next.start, end: next.end }) : next
      return date === null ? $.evolve(range) : $.evolve({ ...range, month: DateTime.startOf(date, "month") })
    },
    Moved: ($, { month }) => $.evolve({ month }),
    Widened: ($, { wide }) => $.evolve({ wide })
  },
  subscriptions: () => [HtmlSubscription.onMediaQuery("(min-width: 640px)", (wide) => Message.Widened({ wide }))],
  view: (h, model) => {
    const props = h.props
    const { id, labels } = props
    const range = model.start !== null && model.end !== null ? { start: model.start, end: model.end } : null
    const shown = props.value === null
      ? labels.empty
      : formatDateRange({ range: { start: dateOf(props.value.start), end: dateOf(props.value.end) }, locale: props.locale })
    const locale = props.locale === undefined ? {} : { locale: props.locale }
    const limits = { ...(props.min === undefined ? {} : { min: props.min }), ...(props.max === undefined ? {} : { max: props.max }) }

    const presets = h.div
      .class("flex flex-wrap gap-1 border-b pb-3 sm:flex-col sm:flex-nowrap sm:border-e sm:border-b-0 sm:pe-3 sm:pb-0")
      .attrs({ role: "group", "aria-label": labels.presets })
      .children(
        ...props.presets.map((preset) => {
          const pressed = range !== null && sameRange(range, preset)
          // A preset reaching past `min` or `max` is disabled, not cut to fit: cut, "Last 30 days"
          // would fill in fewer days than it says.
          const outside = (props.min !== undefined && DateTime.isLessThan(preset.start, props.min)) ||
            (props.max !== undefined && DateTime.isGreaterThan(preset.end, props.max))
          const button = h.button
            .key(preset.id)
            .attrs({ type: "button", "aria-pressed": pressed ? "true" : "false", "data-preset": preset.id, ...(outside ? { disabled: "" } : {}) })
            .class(buttonVariants({
              variant: "ghost",
              size: "sm",
              class: "justify-start aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground"
            }))
          return (outside ? button : button.on("click", () => Message.Picked({ start: preset.start, end: preset.end })))
            .children(
              // The tick says which preset is chosen without relying on colour.
              Icon(h, { icon: Check, class: pressed ? "" : "invisible" }),
              preset.label
            )
        })
      )

    const calendar = RangeCalendar(h, {
      key: `${id}-calendar`,
      props: { value: range, month: model.month, months: model.wide ? 2 : 1, today: props.today, ...limits, ...locale },
      onEmit: {
        Picked: ({ end, start }) => Message.Picked({ start, end }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (rangeCalendar) =>
        RangeCalendarRoot(h, rangeCalendar, { variant: "ghost", class: "p-0" }).children(
          h.div.class("flex items-start gap-4").children(
            ...rangeCalendar.months.map((month, index) =>
              h.div.key(String(index)).class("grid content-start gap-2").attr("data-month", "").children(
                index === 0
                  ? RangeCalendarHeader(h, rangeCalendar, {
                    month,
                    labels: { previous: labels.previousMonth, next: labels.nextMonth }
                  })
                  : CalendarHeading(h, rangeCalendar, { month }),
                RangeCalendarGrid(h, rangeCalendar, { month })
              )
            )
          )
        )
    })

    const field = (end: "start" | "end") =>
      DateField(h, {
        key: `${id}-${end}`,
        props: { value: model[end], ...locale },
        onEmit: { Committed: ({ date }) => Message.Typed({ end, date }) },
        view: (dateField) =>
          h.div.class("grid gap-1").children(
            h.label.class("text-xs font-medium text-foreground").attr("for", `${id}-${end}`).children(labels[end]),
            DateFieldInput(h, dateField, { size: "sm", labels, element: h.input.attr("id", `${id}-${end}`) })
          )
      })

    return Popover(h, {
      key: `${id}-popover`,
      props: { open: model.open, align: "start", sideOffset: 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class(cn("inline-block", props.class)).attr("id", id).children(
          popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline", class: "justify-start tabular-nums" })) })
            .attr("aria-label", labels.trigger({ label: props.label, range: shown }))
            .children(Icon(h, { icon: CalendarRange, class: "text-muted-foreground" }), h.span.children(shown)),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover, { size: "auto" }).attr("data-date-range-picker", id).children(
                PopoverTitle(h, popover, { class: "sr-only" }).children(props.label),
                h.div.class("flex flex-col gap-3 sm:flex-row").children(
                  presets,
                  h.div.class("grid content-start gap-3").children(
                    calendar,
                    h.div.class("flex flex-wrap gap-3").children(field("start"), field("end"))
                  )
                ),
                PopoverFooter(h, { class: "mt-3 border-t pt-3" }).children(
                  popover.close(h.button.class(buttonVariants({ variant: "ghost", size: "sm" }))).children(labels.cancel),
                  Button(h, {
                    size: "sm",
                    props: { disabled: range === null, focusableWhenDisabled: true },
                    onPress: Message.Applied()
                  }).children(labels.apply)
                )
              )
            )
          )
        )
    })
  }
})

/**
 * A button that shows a range of dates, such as "1–30 Nov 2026", for report
 * filters. It opens a popover with presets on the start side, two months of
 * calendar (one under 640px wide), and two typed date fields. The range
 * changes only on Apply: Cancel, Escape or a press outside drop what was
 * chosen, and the next opening starts from `value` again.
 *
 * It keeps the popover's state itself: pass the applied range as `value`,
 * and store what `onChange` sends.
 */
export const DateRangePicker = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: element ids start with it, and the picker keeps its own state under it. */
    readonly id: string
    /** What the range is for, such as "Assigned between". It starts the button's name and names the popover. */
    readonly label: string
    /** The applied range. The button reads `labels.empty` when left out. */
    readonly value?: DateRange | undefined
    /** The message to send with the new range when Apply is pressed. */
    readonly onChange: (range: DateRange) => Msg
    /** The preset buttons. `dateRangePresets` (last 7 and 30 days, this month, last month, this year) when left out; pass `[]` for none. A preset that starts before `min` or ends after `max` is disabled. */
    readonly presets?: ReadonlyArray<DateRangePreset> | undefined
    /** The first day that can be picked or typed. */
    readonly min?: Date | undefined
    /** The last day that can be picked or typed. */
    readonly max?: Date | undefined
    /** The current moment, for "today" in the calendar and the default presets. The clock's when left out; set it in tests. */
    readonly now?: Date | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for the range on the button, the month names and the order of the typed fields. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording, such as a translation. See `DateRangePickerLabels`. */
    readonly labels?: Partial<DateRangePickerLabels> | undefined
    /** Draws the popover open at first, as for a screenshot. */
    readonly defaultOpen?: boolean | undefined
    readonly class?: string | undefined
  }
) => {
  const now = options.now ?? new Date()
  const labels = { ...dateRangePickerLabels, ...options.labels }
  const presets = options.presets ?? dateRangePresets({ now, labels })
  return Component(h, {
    key: options.id,
    props: {
      id: options.id,
      label: options.label,
      value: options.value === undefined ? null : ordered({ start: dayOf(options.value.start), end: dayOf(options.value.end) }),
      presets: presets.map((preset) => ({
        id: preset.id,
        label: preset.label,
        ...ordered({ start: dayOf(preset.range.start), end: dayOf(preset.range.end) })
      })),
      today: dayOf(now),
      ...(options.min === undefined ? {} : { min: dayOf(options.min) }),
      ...(options.max === undefined ? {} : { max: dayOf(options.max) }),
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      labels,
      defaultOpen: options.defaultOpen === true,
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Changed: ({ end, start }) => options.onChange({ start: dateOf(start), end: dateOf(end) })
    }
  })
}
