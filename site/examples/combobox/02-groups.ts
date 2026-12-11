import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"
import {
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxTrigger
} from "#ui/combobox"

export const meta = { title: "Grouped options", about: "Give each item a `group` and draw `combobox.groups`: it follows the filter, so a group with no match left drops out with its heading." }

const items = [
  { value: "amoxicillin", label: "Amoxicillin", group: "Antibiotics" },
  { value: "doxycycline", label: "Doxycycline", group: "Antibiotics" },
  { value: "ibuprofen", label: "Ibuprofen", group: "Pain relief" },
  { value: "paracetamol", label: "Paracetamol", group: "Pain relief" },
  { value: "codeine", label: "Codeine", group: "Pain relief" }
]

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { value: Schema.NullOr(Schema.String) },
  Typed: { text: Schema.String }
})

const Demo = Html.component({
  name: "ExampleComboboxGroups",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, value: null, text: "" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { value }) => $.evolve({ value }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: { open: model.open, inputValue: model.text, items, value: model.value },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ value: typeof value === "string" ? value : null }),
        RequestedInputValue: ({ inputValue }) => Message.Typed({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) =>
        h.div.children(
          ComboboxLabel(h, combobox).children("Medicine"),
          ComboboxInputGroup(h, combobox).children(
            ComboboxInput(h, combobox).attr("placeholder", "Type to filter"),
            ComboboxTrigger(h, combobox).attr("aria-label", "Show all medicines")
          ),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxEmpty(h, combobox).children("No medicine matches."),
              ComboboxList(h, combobox).children(
                ...combobox.groups.map(({ items, key = "" }) =>
                  ComboboxGroup(h, combobox, { group: key }).children(
                    ComboboxGroupLabel(h, combobox, { group: key }).children(key),
                    ...items.map(({ label, value }) =>
                      ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
                    )
                  )
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "combobox-groups" })
