import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateRangePicker } from "#ui/date-range-picker"

export const meta = {
  title: "A report filter",
  about: "Starts on last month and can't go past today, set with `max`. The table's caption follows only once Apply is pressed; Cancel leaves it as it was."
}

const Message = UiSchema.TaggedEnum({ Filtered: { start: Schema.Date, end: Schema.Date } })

const Demo = Html.component({
  name: "ExampleDateRangePickerReport",
  model: Schema.Struct({ start: Schema.Date, end: Schema.Date }),
  message: Message
}).make({
  init: () => {
    const today = new Date()
    return { start: new Date(today.getFullYear(), today.getMonth() - 1, 1), end: new Date(today.getFullYear(), today.getMonth(), 0) }
  },
  update: { Filtered: (_, { end, start }) => ({ start, end }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-3").children(
      DateRangePicker(h, {
        id: "example-date-range-report",
        label: "Due between",
        value: { start: model.start, end: model.end },
        onChange: ({ end, start }) => Message.Filtered({ start, end }),
        max: new Date(),
        locale: "en-GB"
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").attr("aria-live", "polite").children(
        `Showing courses due from ${model.start.toLocaleDateString("en-GB")} to ${model.end.toLocaleDateString("en-GB")}.`
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-range-picker-report" })
