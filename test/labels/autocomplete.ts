import { Autocomplete } from "effect/ui/kit"
import {
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteInputGroup,
  AutocompleteItem,
  AutocompleteLabel,
  autocompleteLabels,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePositioner,
  AutocompleteTrigger
} from "../../ui/autocomplete.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// `dismiss` is the kit's own `dismissLabel` prop, for its hidden dismiss button.
export default {
  component: "autocomplete",
  english: { ...autocompleteLabels, dismiss: "Dismiss" },
  view: (h, labels) =>
    Autocomplete(h, {
      key: "fixture",
      props: {
        open: true,
        value: "as",
        items: [{ value: "aspirina", label: "Aspirina" }],
        dismissLabel: labels.dismiss
      },
      onEmit: {
        RequestedOpen: () => noop,
        RequestedClose: () => noop,
        Updated: () => noop,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteLabel(h, autocomplete).children("Remédio"),
          AutocompleteInputGroup(h, autocomplete).children(
            AutocompleteInput(h, autocomplete),
            AutocompleteClear(h, autocomplete, { labels }),
            AutocompleteTrigger(h, autocomplete, { labels })
          ),
          AutocompletePositioner(h, autocomplete).children(
            AutocompletePopup(h, autocomplete).children(
              AutocompleteEmpty(h, autocomplete).children("Nenhum."),
              AutocompleteList(h, autocomplete).children(
                ...autocomplete.items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
              )
            )
          )
        )
    })
} satisfies LabelFixture
