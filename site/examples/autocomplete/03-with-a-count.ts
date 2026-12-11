import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete } from "effect/ui/kit"
import {
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePositioner,
  AutocompleteStatus
} from "#ui/autocomplete"

export const meta = { title: "With a result count", about: "`AutocompleteStatus` is a polite live region: a count there is read out as the list narrows, without moving focus. `limit` caps how many are drawn." }

const towns = ["Bath", "Bedford", "Belfast", "Birmingham", "Blackpool", "Bolton", "Bournemouth", "Bradford", "Brighton", "Bristol"]
  .map((town) => ({ value: town.toLowerCase(), label: town }))

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { text: Schema.String } })

const Demo = Html.component({
  name: "ExampleAutocompleteCount",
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
      props: { open: model.open, value: model.text, items: towns, limit: 5 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Updated: ({ value }) => Message.Typed({ text: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) => {
        const shown = autocomplete.items.length
        const matching = towns.filter((town) => town.label.toLowerCase().includes(model.text.toLowerCase())).length
        return h.div.children(
          AutocompleteLabel(h, autocomplete).children("Town"),
          AutocompleteInputGroup(h, autocomplete).children(
            AutocompleteInput(h, autocomplete).attr("placeholder", "Start with B"),
            AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the town")
          ),
          AutocompletePositioner(h, autocomplete).children(
            AutocompletePopup(h, autocomplete).children(
              AutocompleteStatus(h, autocomplete).children(
                matching === 0 ? "" : shown < matching ? `Showing ${shown} of ${matching} towns` : `${matching} towns`
              ),
              AutocompleteEmpty(h, autocomplete).children("No town matches."),
              AutocompleteList(h, autocomplete).children(
                ...autocomplete.items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
              )
            )
          )
        )
      }
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "autocomplete-count" })
