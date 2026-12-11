import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Combobox } from "effect/ui/kit"
import {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxEmpty,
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
import { options, playground } from "../playground.ts"

const wards = ["Cardiology", "Maternity", "Neonatal", "Oncology", "Paediatrics", "Renal", "Respiratory"]
  .map((label) => ({ value: label.toLowerCase(), label }))

const labelOf = (value: string) => wards.find((ward) => ward.value === value)?.label ?? value

const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Picked: { values: Schema.Array(Schema.String) },
  Typed: { text: Schema.String }
})

const Demo = Html.component({
  name: "PlaygroundCombobox",
  props: Schema.Struct({
    multiple: Schema.Boolean,
    autoHighlight: Schema.Boolean,
    placeholder: Schema.String,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Boolean, values: Schema.Array(Schema.String), text: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, values: [], text: "" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Picked: ($, { values }) => $.evolve({ values }),
    Typed: ($, { text }) => $.evolve({ text })
  },
  view: (h, model) =>
    Combobox(h, {
      props: {
        open: model.open,
        inputValue: model.text,
        items: wards,
        value: h.props.multiple ? model.values : model.values[0] ?? null,
        multiple: h.props.multiple,
        autoHighlight: h.props.autoHighlight,
        readOnly: h.props.readOnly,
        disabled: h.props.disabled
      },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ value }) => Message.Picked({ values: value === null ? [] : typeof value === "string" ? [value] : value }),
        RequestedInputValue: ({ inputValue }) => Message.Typed({ text: inputValue }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (combobox) => {
        const input = ComboboxInput(h, combobox).attr("placeholder", h.props.placeholder)
        return h.div.children(
          ComboboxLabel(h, combobox).children("Ward"),
          ComboboxInputGroup(h, combobox).children(
            h.props.multiple
              ? ComboboxChips(h, combobox).children(
                ...model.values.map((value) =>
                  ComboboxChip(h, combobox, { value }).children(
                    labelOf(value),
                    ComboboxChipRemove(h, combobox, { value, label: `Remove ${labelOf(value)}` })
                  )
                ),
                input
              )
              : input,
            ComboboxClear(h, combobox)?.attr("aria-label", "Clear the ward"),
            ComboboxTrigger(h, combobox).attr("aria-label", "Show all wards")
          ),
          ComboboxPositioner(h, combobox).children(
            ComboboxPopup(h, combobox).children(
              ComboboxEmpty(h, combobox).children("No ward matches."),
              ComboboxList(h, combobox).children(
                ...combobox.items.map(({ label, value }) =>
                  ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
                )
              )
            )
          )
        )
      }
    })
})

export default playground({
  name: "combobox",
  controls: [
    { kind: "toggle", name: "multiple", label: "Multiple", initial: false },
    { kind: "toggle", name: "autoHighlight", label: "Highlight first match", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "placeholder", label: "Placeholder", initial: "Type to filter" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-combobox",
      props: {
        multiple: values.on("multiple"),
        autoHighlight: values.on("autoHighlight"),
        placeholder: values.text("placeholder"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const multiple = values.on("multiple")
    const props = options({
      multiple,
      autoHighlight: values.on("autoHighlight"),
      readOnly: values.on("readOnly"),
      disabled: values.on("disabled")
    })
    const input = `ComboboxInput(h, combobox).attr("placeholder", ${JSON.stringify(values.text("placeholder"))})`
    const field = multiple
      ? `ComboboxChips(h, combobox).children(
          ...model.wards.map((value) =>
            ComboboxChip(h, combobox, { value }).children(
              labelOf(value),
              ComboboxChipRemove(h, combobox, { value, label: \`Remove \${labelOf(value)}\` })
            )
          ),
          ${input}
        )`
      : input
    return `Combobox(h, {
  props: { open: model.open, inputValue: model.text, items: wards, value: model.${multiple ? "wards" : "ward"}${props === "" ? "" : `, ${props.slice(2, -2)}`} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Picked: ({ value }) => Msg.Picked({ value }),
    RequestedInputValue: ({ inputValue }) => Msg.Typed({ text: inputValue }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (combobox) =>
    h.div.children(
      ComboboxLabel(h, combobox).children("Ward"),
      ComboboxInputGroup(h, combobox).children(
        ${field},
        ComboboxClear(h, combobox)?.attr("aria-label", "Clear the ward"),
        ComboboxTrigger(h, combobox).attr("aria-label", "Show all wards")
      ),
      ComboboxPositioner(h, combobox).children(
        ComboboxPopup(h, combobox).children(
          ComboboxEmpty(h, combobox).children("No ward matches."),
          ComboboxList(h, combobox).children(
            ...combobox.items.map(({ label, value }) =>
              ComboboxItem(h, combobox, { value }).children(label, ComboboxItemIndicator(h, combobox, { value }))
            )
          )
        )
      )
    )
})`
  }
})
