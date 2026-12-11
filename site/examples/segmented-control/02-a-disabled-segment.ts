import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SegmentedControl } from "#ui/segmented-control"

export const meta = { title: "A disabled segment", about: "A segment with `disabled: true` stays in view but can't be picked; the arrow keys skip it." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleSegmentedControlDisabled", model: Schema.Struct({ range: Schema.String }), message: Message }).make({
  init: () => ({ range: "week" }),
  update: { Picked: (_, { value }) => ({ range: value }) },
  view: (h, model) =>
    SegmentedControl(h, {
      key: "segmented-control-range",
      label: "Date range",
      value: model.range,
      items: [
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
        { value: "year", label: "Year", disabled: true }
      ],
      onPick: (value) => Message.Picked({ value })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "segmented-control-disabled" })
