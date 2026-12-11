import { DateTime, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, CalendarHeading, CalendarRoot } from "#ui/calendar"
import { options, playground } from "../playground.ts"

type CalendarVariant = NonNullable<NonNullable<Parameters<typeof CalendarRoot>[2]>["variant"]>

const variants: ReadonlyArray<CalendarVariant> = ["card", "ghost"]
const weekStarts = ["Monday", "Sunday"] as const

const Message = UiSchema.TaggedEnum({
  Picked: { date: Schema.DateTimeUtc },
  Moved: { month: Schema.DateTimeUtc }
})

const Demo = Html.component({
  name: "PlaygroundCalendar",
  props: Schema.Struct({
    variant: Schema.Literals(["card", "ghost"]),
    months: Schema.Number,
    firstDayOfWeek: Schema.Literals([0, 1]),
    disabled: Schema.Boolean,
    readOnly: Schema.Boolean
  }),
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc), month: Schema.DateTimeUtc, today: Schema.DateTimeUtc }),
  message: Message
}).make({
  init: () => {
    const today = DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))
    return { date: null, month: DateTime.startOf(today, "month"), today }
  },
  update: {
    Picked: ($, { date }) => $.evolve({ date }),
    Moved: ($, { month }) => $.evolve({ month })
  },
  view: (h, model) =>
    Calendar(h, {
      props: {
        value: model.date,
        month: model.month,
        today: model.today,
        months: h.props.months,
        firstDayOfWeek: h.props.firstDayOfWeek,
        disabled: h.props.disabled,
        readOnly: h.props.readOnly
      },
      onEmit: {
        Picked: ({ date }) => Message.Picked({ date }),
        RequestedMonth: ({ month }) => Message.Moved({ month })
      },
      view: (calendar) => {
        const root = CalendarRoot(h, calendar, { variant: h.props.variant })
        return calendar.months.length === 1
          ? root.children(CalendarHeader(h, calendar), CalendarGrid(h, calendar))
          : root.children(
            h.div.class("flex flex-wrap items-start gap-4").children(
              ...calendar.months.map((month, index) =>
                h.div.class("grid content-start gap-2").children(
                  index === 0 ? CalendarHeader(h, calendar, { month }) : CalendarHeading(h, calendar, { month }),
                  CalendarGrid(h, calendar, { month })
                )
              )
            )
          )
      }
    })
})

export default playground({
  name: "calendar",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "card" },
    { kind: "choice", name: "months", label: "Months", options: ["1", "2"], initial: "1" },
    { kind: "choice", name: "weekStart", label: "Week starts on", options: weekStarts, initial: "Monday" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-calendar",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "card",
        months: values.text("months") === "2" ? 2 : 1,
        firstDayOfWeek: values.text("weekStart") === "Sunday" ? 0 : 1,
        disabled: values.on("disabled"),
        readOnly: values.on("readOnly")
      }
    }),
  code: (values) => {
    const props = options(
      {
        months: values.text("months") === "2" ? 2 : undefined,
        firstDayOfWeek: values.text("weekStart") === "Sunday" ? 0 : undefined,
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    )
    const root = options({ variant: values.text("variant") }, { variant: "card" })
    const extra = props === "" ? "" : `, ${props.slice(2, -2)}`
    const view = values.text("months") === "2"
      ? `CalendarRoot(h, calendar${root === "" ? "" : `, ${root}`}).children(
      h.div.class("flex flex-wrap items-start gap-4").children(
        ...calendar.months.map((month, index) =>
          h.div.class("grid content-start gap-2").children(
            index === 0 ? CalendarHeader(h, calendar, { month }) : CalendarHeading(h, calendar, { month }),
            CalendarGrid(h, calendar, { month })
          )
        )
      )
    )`
      : `CalendarRoot(h, calendar${root === "" ? "" : `, ${root}`}).children(CalendarHeader(h, calendar), CalendarGrid(h, calendar))`
    return `Calendar(h, {
  props: { value: model.date, month: model.month, today: model.today${extra} },
  onEmit: {
    Picked: ({ date }) => Msg.Picked({ date }),
    RequestedMonth: ({ month }) => Msg.Moved({ month })
  },
  view: (calendar) =>
    ${view}
})`
  }
})
