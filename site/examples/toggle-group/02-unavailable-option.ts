import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"

export const meta = { title: "One option unavailable", about: "An item with `disabled: true` in `items` ignores presses and the arrow keys skip it." }

const shifts = [{ value: "early", label: "Early" }, { value: "late", label: "Late" }, { value: "night", label: "Night", disabled: true }]

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.Array(Schema.String) } })

const Shift = Html.component({ name: "ExampleToggleGroupUnavailable", model: Schema.Struct({ shift: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ shift: ["early"] }),
  update: { Picked: ($, { value }) => $.evolve({ shift: value }) },
  view: (h, model) =>
    ToggleGroup(h, {
      props: { value: model.shift, items: shifts.map(({ value, disabled }) => ({ value, disabled: disabled ?? false })) },
      onEmit: ({ value }) => Message.Picked({ value }),
      view: (group) =>
        ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Shift").children(
          shifts.map((shift) => ToggleGroupItem(h, group, { variant: "outline", value: shift.value, class: "px-3" }).children(shift.label))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Shift(h, { key: "toggle-group-unavailable-option" })
