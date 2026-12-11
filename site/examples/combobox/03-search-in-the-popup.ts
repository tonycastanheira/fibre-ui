import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"
import {
  ComboboxButton,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSearchInput
} from "#ui/combobox"

export const meta = { title: "Search inside the popup", about: "With `inputInPopup` the control looks like a select, and the search field opens at the top of the list. Its `placeholder` is also its name." }

const zones = ["London", "Lisbon", "Dublin", "Paris", "Berlin", "Athens", "Helsinki", "Istanbul"]
  .map((city) => ({ value: city.toLowerCase(), label: city }))

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { value: Schema.NullOr(Schema.String) },
  Typed: { text: Schema.String }
})

const Demo = Html.component({
  name: "ExampleComboboxInputInPopup",
  model: Schema.Struct({ open: Schema.Boolean, value: Schema.NullOr(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, value: "lisbon", text: "" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open, text: "" }),
    Picked: ($, { value }) => $.evolve({ value }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: { open: model.open, inputValue: model.text, items: zones, value: model.value, inputInPopup: true, placeholder: "Choose a city" },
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
          ComboboxLabel(h, combobox).children("Time zone"),
          ComboboxButton(h, combobox),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxSearchInput(h, combobox, { placeholder: "Search cities" }),
              ComboboxEmpty(h, combobox).children("No city matches."),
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

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "combobox-input-in-popup" })
