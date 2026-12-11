import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"
import {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner
} from "#ui/combobox"

export const meta = { title: "Several values as chips", about: "With `multiple`, each picked value is a chip before the input. Backspace in an empty input removes the last; each chip's cross is named for what it removes." }

const skills = ["Triage", "Wound care", "Phlebotomy", "Cannulation", "Catheterisation", "Tracheostomy care"]
  .map((label) => ({ value: label.toLowerCase().replaceAll(" ", "-"), label }))

const labelOf = (value: string) => skills.find((skill) => skill.value === value)?.label ?? value

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { values: Schema.Array(Schema.String) },
  Typed: { text: Schema.String }
})

const Demo = Html.component({
  name: "ExampleComboboxMultiple",
  model: Schema.Struct({ open: Schema.Boolean, values: Schema.Array(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, values: ["triage", "phlebotomy"], text: "" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { values }) => $.evolve({ values }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: { open: model.open, inputValue: model.text, items: skills, value: model.values, multiple: true },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ values: Array.isArray(value) ? value : [] }),
        RequestedInputValue: ({ inputValue }) => Message.Typed({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxLabel(h, combobox).children("Skills"),
          ComboboxInputGroup(h, combobox, { class: "w-80" }).children(
            ComboboxChips(h, combobox).children(
              ...model.values.map((value) =>
                ComboboxChip(h, combobox, { value }).children(
                  labelOf(value),
                  ComboboxChipRemove(h, combobox, { value, label: `Remove ${labelOf(value)}` })
                )
              ),
              ComboboxInput(h, combobox).attr("placeholder", model.values.length === 0 ? "Add a skill" : "")
            )
          ),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxEmpty(h, combobox).children("No skill matches."),
              ComboboxList(h, combobox).children(
                ...combobox.items.map(({ label, value }) =>
                  ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "combobox-multiple" })
