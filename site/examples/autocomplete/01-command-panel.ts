import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"
import {
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePanel,
  AutocompleteSearchIcon,
  AutocompleteShortcut
} from "#ui/autocomplete"

export const meta = { title: "A command panel", about: "With `inline`, the list sits under the input in an `AutocompletePanel` with no popup, as in a command palette. The `command` input group is its top row." }

const commands = [
  { value: "new-note", label: "New handover note", keys: "N" },
  { value: "find-patient", label: "Find a patient", keys: "P" },
  { value: "open-rota", label: "Open this week's rota", keys: "R" },
  { value: "settings", label: "Settings", keys: "," }
]

const Message = UiSchema.TaggedEnum({ Typed: { text: Schema.String } })

const Demo = Html.component({
  name: "ExampleAutocompleteCommandPanel",
  model: Schema.Struct({ text: Schema.String }),
  message: Message
}).make({
  init: () => ({ text: "" }),
  update: { Typed: ($, { text }) => $.evolve({ text }) },
  view: (h, model) =>
    Autocomplete(h, {
      props: { open: false, value: model.text, items: commands, inline: true, autoHighlight: true },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Updated: ({ value }) => Message.Typed({ text: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        AutocompletePanel(h, { class: "max-w-sm" }).children(
          AutocompleteLabel(h, autocomplete, { class: "sr-only" }).children("Command"),
          AutocompleteInputGroup(h, autocomplete, { variant: "command" }).children(
            AutocompleteSearchIcon(h),
            AutocompleteInput(h, autocomplete).attr("placeholder", "Type a command")
          ),
          AutocompleteEmpty(h, autocomplete).children("No command matches."),
          AutocompleteList(h, autocomplete).children(
            ...autocomplete.items.map(({ label, value }) =>
              AutocompleteItem(h, autocomplete, { value }).children(
                label,
                AutocompleteShortcut(h).children(commands.find((command) => command.value === value)?.keys ?? "")
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "autocomplete-command-panel" })
