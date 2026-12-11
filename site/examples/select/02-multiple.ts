import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"
import {
  SelectIcon,
  SelectItem,
  SelectItemCheckbox,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"

export const meta = { title: "Several at once", about: "With `multiple`, `value` is an array, picking an option leaves the list open, and `SelectItemCheckbox` shows each option's state." }

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => ({ value: day.toLowerCase(), label: day }))

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Picked: { values: Schema.Array(Schema.String) } })

const Demo = Html.component({
  name: "ExampleSelectMultiple",
  model: Schema.Struct({ open: Schema.Boolean, values: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, values: ["monday", "thursday"] }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { values }) => $.evolve({ values })
  },
  view: (h, model) =>
    Select(h, {
      props: { open: model.open, items: days, value: model.values, multiple: true, placeholder: "No days" },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ values: Array.isArray(value) ? value : [] }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Clinic days"),
          SelectTrigger(h, select, { class: "w-56" }).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select).children(
              ...days.map(({ label, value }) =>
                SelectItem(h, select, { value }).children(SelectItemCheckbox(h), SelectItemText(h, select).children(label))
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "select-multiple" })
