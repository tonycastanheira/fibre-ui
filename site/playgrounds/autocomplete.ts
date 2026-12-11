import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Autocomplete, AutocompleteMode } from "effect/ui/kit"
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
  AutocompleteSearchIcon
} from "#ui/autocomplete"
import { options, playground } from "../playground.ts"

const modes: ReadonlyArray<AutocompleteMode> = ["list", "both", "inline", "none"]

const medicines = ["Amoxicillin", "Aspirin", "Atorvastatin", "Ibuprofen", "Insulin", "Metformin", "Omeprazole", "Paracetamol"]
  .map((name) => ({ value: name.toLowerCase(), label: name }))

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { text: Schema.String } })

const Demo = Html.component({
  name: "PlaygroundAutocomplete",
  props: Schema.Struct({
    mode: AutocompleteMode,
    autoHighlight: Schema.Boolean,
    placeholder: Schema.String,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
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
      props: {
        open: model.open,
        value: model.text,
        items: medicines,
        mode: h.props.mode,
        autoHighlight: h.props.autoHighlight,
        readOnly: h.props.readOnly,
        disabled: h.props.disabled
      },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Updated: ({ value }) => Message.Typed({ text: value }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (autocomplete) =>
        h.div.children(
          AutocompleteLabel(h, autocomplete).children("Medicine"),
          AutocompleteInputGroup(h, autocomplete).children(
            AutocompleteSearchIcon(h),
            AutocompleteInput(h, autocomplete).attr("placeholder", h.props.placeholder),
            AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the search")
          ),
          AutocompletePositioner(h, autocomplete).children(
            AutocompletePopup(h, autocomplete).children(
              AutocompleteEmpty(h, autocomplete).children("No medicine matches."),
              AutocompleteList(h, autocomplete).children(
                ...autocomplete.items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
              )
            )
          )
        )
    })
})

export default playground({
  name: "autocomplete",
  controls: [
    { kind: "choice", name: "mode", label: "Mode", options: modes, initial: "list" },
    { kind: "toggle", name: "autoHighlight", label: "Highlight first match", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "placeholder", label: "Placeholder", initial: "Start typing a name" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-autocomplete",
      props: {
        mode: modes.find((each) => each === values.text("mode")) ?? "list",
        autoHighlight: values.on("autoHighlight"),
        placeholder: values.text("placeholder"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const props = options(
      {
        mode: values.text("mode"),
        autoHighlight: values.on("autoHighlight"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      },
      { mode: "list" }
    )
    return `Autocomplete(h, {
  props: { open: model.open, value: model.text, items: medicines${props === "" ? "" : `, ${props.slice(2, -2)}`} },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Updated: ({ value }) => Msg.Typed({ text: value }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (autocomplete) =>
    h.div.children(
      AutocompleteLabel(h, autocomplete).children("Medicine"),
      AutocompleteInputGroup(h, autocomplete).children(
        AutocompleteSearchIcon(h),
        AutocompleteInput(h, autocomplete).attr("placeholder", ${JSON.stringify(values.text("placeholder"))}),
        AutocompleteClear(h, autocomplete)?.attr("aria-label", "Clear the search")
      ),
      AutocompletePositioner(h, autocomplete).children(
        AutocompletePopup(h, autocomplete).children(
          AutocompleteEmpty(h, autocomplete).children("No medicine matches."),
          AutocompleteList(h, autocomplete).children(
            ...autocomplete.items.map(({ label, value }) => AutocompleteItem(h, autocomplete, { value }).children(label))
          )
        )
      )
    )
})`
  }
})
