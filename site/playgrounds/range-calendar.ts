import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RangeCalendar } from "effect/ui/kit"
import { CalendarHeading, CalendarNext, CalendarPrevious } from "#ui/calendar"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"
import { options, playground } from "../playground.ts"

type RangeCalendarVariant = NonNullable<NonNullable<Parameters<typeof RangeCalendarRoot>[2]>["variant"]>

const variants: ReadonlyArray<RangeCalendarVariant> = ["card", "ghost"]

const Message = UiSchema.TaggedEnum({
  Picked: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc }
})

const Range = Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc })

const Demo = Html.component({
  name: "PlaygroundRangeCalendar",
  props: Schema.Struct({
    variant: Schema.Literals(["card", "ghost"]),
    months: Schema.Number,
    disabled: Schema.Boolean,
    readOnly: Schema.Boolean
  }),
  model: Schema.Struct({ range: Schema.NullOr(Range), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.startOf(DateTime.nowUnsafe(), "day")
    return { range: { start: DateTime.add(today, { days: 2 }), end: DateTime.add(today, { days: 6 }) }, month: DateTime.startOf(today, "month"), today }
  },
  update: {
    Picked: ($, { end, start }) => $.evolve({ range: { start, end } }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    RangeCalendar(h, {
      props: {
        value: model.range,
        month: model.month,
        today: model.today,
        months: h.props.months,
        disabled: h.props.disabled,
        readOnly: h.props.readOnly
      },
      onEmit: {
        Picked: ({ end, start }) => Message.Picked({ start, end }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (rangeCalendar) => {
        const root = RangeCalendarRoot(h, rangeCalendar, { variant: h.props.variant })
        return rangeCalendar.months.length === 1
          ? root.children(RangeCalendarHeader(h, rangeCalendar), RangeCalendarGrid(h, rangeCalendar))
          : root.children(
            h.div.class("flex items-center justify-end gap-0.5").children(
              CalendarPrevious(h, rangeCalendar),
              CalendarNext(h, rangeCalendar)
            ),
            h.div.class("flex flex-wrap gap-4").children(
              ...rangeCalendar.months.map((month) =>
                h.div.class("grid gap-2").children(
                  CalendarHeading(h, rangeCalendar, { month }),
                  RangeCalendarGrid(h, rangeCalendar, { month })
                )
              )
            )
          )
      }
    })
})

export default playground({
  name: "range-calendar",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "card" },
    { kind: "choice", name: "months", label: "Months", options: ["1", "2"], initial: "1" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-range-calendar",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "card",
        months: values.text("months") === "2" ? 2 : 1,
        disabled: values.on("disabled"),
        readOnly: values.on("readOnly")
      }
    }),
  code: (values) => {
    const props = options({
      months: values.text("months") === "2" ? 2 : undefined,
      readOnly: values.on("readOnly"),
      disabled: values.on("disabled")
    })
    const root = options({ variant: values.text("variant") }, { variant: "card" })
    const rootArgs = `rangeCalendar${root === "" ? "" : `, ${root}`}`
    const view = values.text("months") === "2"
      ? `RangeCalendarRoot(h, ${rootArgs}).children(
      h.div.class("flex justify-end").children(CalendarPrevious(h, rangeCalendar), CalendarNext(h, rangeCalendar)),
      h.div.class("flex flex-wrap gap-4").children(
        ...rangeCalendar.months.map((month) =>
          h.div.class("grid gap-2").children(
            CalendarHeading(h, rangeCalendar, { month }),
            RangeCalendarGrid(h, rangeCalendar, { month })
          )
        )
      )
    )`
      : `RangeCalendarRoot(h, ${rootArgs}).children(
      RangeCalendarHeader(h, rangeCalendar),
      RangeCalendarGrid(h, rangeCalendar)
    )`
    return `RangeCalendar(h, {
  props: { value: model.range, month: model.month, today: model.today${props === "" ? "" : `, ${props.slice(2, -2)}`} },
  onEmit: {
    Picked: ({ start, end }) => Msg.Picked({ start, end }),
    RequestedMonth: ({ month }) => Msg.Moved({ month })
  },
  view: (rangeCalendar) =>
    ${view}
})`
  }
})
