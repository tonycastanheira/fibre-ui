import { Combobox } from "effect/ui/kit"
import {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  comboboxLabels,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxTrigger
} from "../../ui/combobox.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const items = [{ value: "a", label: "Cardiologia" }, { value: "b", label: "Pediatria" }]

export default {
  component: "combobox",
  english: comboboxLabels,
  // Open, with a value, so the clear button and a chip's remove button show.
  view: (h, labels) =>
    Combobox(h, {
      key: "fixture",
      props: { open: true, inputValue: "", items, value: ["a"], multiple: true, dismissLabel: "Fechar", removedLabel: "removida" },
      onEmit: {
        RequestedOpen: () => noop,
        RequestedClose: () => noop,
        Picked: () => noop,
        RequestedInputValue: () => noop,
        Highlighted: () => noop,
        Settled: () => noop
      },
      view: (combobox) =>
        h.div.children(
          ComboboxLabel(h, combobox).children("Especialidades"),
          ComboboxInputGroup(h, combobox).children(
            ComboboxChips(h, combobox).children(
              ComboboxChip(h, combobox, { value: "a" }).children("Cardiologia", ComboboxChipRemove(h, combobox, { value: "a", labels })),
              ComboboxInput(h, combobox)
            ),
            ComboboxClear(h, combobox, { labels }),
            ComboboxTrigger(h, combobox, { labels })
          ),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxList(h, combobox).children(...combobox.items.map(({ label, value }) => ComboboxItem(h, combobox, { value }).children(label)))
            )
          )
        )
    })
} satisfies LabelFixture
