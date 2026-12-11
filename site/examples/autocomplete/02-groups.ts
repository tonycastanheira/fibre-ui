import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"
import {
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePositioner,
  AutocompleteSearchIcon
} from "#ui/autocomplete"

export const meta = { title: "Grouped suggestions", about: "Give each item a `group` and draw `autocomplete.groups`. Recent searches sit above the rest, and a group with no match drops out." }

const items = [
  { value: "sepsis screening", label: "Sepsis screening", group: "Recent" },
  { value: "falls risk", label: "Falls risk", group: "Recent" },
  { value: "pressure ulcer care", label: "Pressure ulcer care", group: "Guidelines" },
  { value: "safe staffing", label: "Safe staffing", group: "Guidelines" },
  { value: "sepsis pathway", label: "Sepsis pathway", group: "Guidelines" }
]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { text: Schema.String } })

const Demo = Html.component({
  name: "ExampleAutocompleteGroups",
  model: Schema.Struct({ open: Schema.Boolean, text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, text: "" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Autocomplete(h, {
      props: { open: model.open, value: model.text, items },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Updated: ({ value }) => Message.Typed({ text: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteLabel(h, autocomplete).children("Search guidance"),
          AutocompleteInputGroup(h, autocomplete).children(
            AutocompleteSearchIcon(h),
            AutocompleteInput(h, autocomplete).attr("placeholder", "Search")
          ),
          AutocompletePositioner(h, autocomplete).children(
            AutocompletePopup(h, autocomplete).children(
              AutocompleteEmpty(h, autocomplete).children("Nothing matches."),
              AutocompleteList(h, autocomplete).children(
                ...autocomplete.groups.map(({ items, key = "" }) =>
                  AutocompleteGroup(h, autocomplete, { group: key }).children(
                    AutocompleteGroupLabel(h, autocomplete, { group: key }).children(key),
                    ...items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
                  )
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "autocomplete-groups" })
