import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"

export const meta = { title: "In a row", about: "`orientation: \"horizontal\"` for a few short options. The arrow keys move between them the same way." }

const shifts = ["Day", "Night", "Weekend"]

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleRadioGroupRow", model: Schema.Struct({ shift: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ shift: "Day" }),
  update: { Picked: (_, { value }) => ({ shift: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      RadioGroupLegend(h).attr("id", "radio-group-row-legend").children("Shift pattern"),
      RadioGroup(h, {
        props: { value: model.shift, items: shifts.map((value) => ({ value })), name: "shift" },
        onEmit: { Picked: ({ value }) => Message.Picked({ value }) },
        view: (group) =>
          RadioGroupRoot(h, group, { orientation: "horizontal" }).attr("aria-labelledby", "radio-group-row-legend").children(
            ...shifts.map((shift) =>
              RadioGroupLabel(h).children(RadioGroupRadio(h, group, { value: shift }).children(RadioGroupIndicator(h, group, { value: shift })), shift)
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "radio-group-row" })
