import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { MultiSelect, type MultiSelectOption } from "#ui/multi-select"
import { playground } from "../playground.ts"

const everyone: ReadonlyArray<MultiSelectOption> = [
  { value: "u-ana", label: "Ana Souza", group: "People", description: "ana.souza@example.com" },
  { value: "u-ben", label: "Ben Okafor", group: "People", description: "ben.okafor@example.com" },
  { value: "u-cai", label: "Cai Lin", group: "People", description: "cai.lin@example.com" },
  { value: "u-dee", label: "Dee Hart", group: "People", description: "dee.hart@example.com" },
  { value: "u-eli", label: "Eli Moss", group: "People", description: "eli.moss@example.com" },
  { value: "u-fay", label: "Fay Ruiz", group: "People", description: "fay.ruiz@example.com" },
  { value: "g-ward", label: "Ward 4B", group: "Groups", description: "42 members" },
  { value: "g-night", label: "Night shift", group: "Groups", description: "18 members" }
]

const counts = ["0", "2", "7"] as const
const maxima = ["none", "3", "8"] as const

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) },
  Pasted: { text: Schema.String }
})

// The preview keeps what is chosen and typed, and filters the list as a
// server would.
const Demo = Html.component({
  name: "PlaygroundMultiSelect",
  props: Schema.Struct({
    start: Schema.Number,
    max: Schema.optional(Schema.Number),
    loading: Schema.Boolean,
    grouped: Schema.Boolean,
    paste: Schema.Boolean
  }),
  model: Schema.Struct({ selected: Schema.Array(Option), query: Schema.String, pasted: Schema.String }),
  message: Message
}).make({
  init: ($) => ({ selected: everyone.slice(0, $.props.start), query: "", pasted: "" }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Pasted: ($, { text }) => ({ ...$.model, pasted: text })
  },
  view: (h, model) => {
    const query = model.query.trim().toLowerCase()
    const found = h.props.loading ? [] : everyone.filter((option) => option.label.toLowerCase().includes(query))
    return h.div.class("grid w-full max-w-md gap-2").children(
      MultiSelect(h, {
        id: "playground-multi-select",
        label: "Assign to",
        selected: model.selected,
        query: model.query,
        results: h.props.grouped ? found : found.map(({ group: _, ...option }) => option),
        loading: h.props.loading,
        max: h.props.max,
        onQuery: (query) => Message.Queried({ query }),
        onChange: (selected) => Message.Changed({ selected }),
        onPaste: h.props.paste ? (text) => Message.Pasted({ text }) : undefined
      }),
      model.pasted === "" ? "" : h.p.class("text-xs text-muted-foreground").children(`onPaste got: ${model.pasted}`)
    )
  }
})

export default playground({
  name: "multi-select",
  controls: [
    { kind: "choice", name: "start", label: "Chosen at first", options: counts, initial: "2" },
    { kind: "choice", name: "max", label: "Most", options: maxima, initial: "none" },
    { kind: "toggle", name: "grouped", label: "Grouped", initial: true },
    { kind: "toggle", name: "loading", label: "Loading", initial: false },
    { kind: "toggle", name: "paste", label: "onPaste", initial: true }
  ],
  render: (h, values) => {
    const start = Number(values.text("start"))
    const max = values.text("max") === "none" ? undefined : Number(values.text("max"))
    return Demo(h, {
      // A new key when the starting choice changes starts the preview again.
      key: `multi-select-playground-${start}`,
      props: {
        start,
        ...(max === undefined ? {} : { max }),
        loading: values.on("loading"),
        grouped: values.on("grouped"),
        paste: values.on("paste")
      }
    })
  },
  code: (values) => {
    const max = values.text("max")
    return `MultiSelect(h, {
  id: "assignees",
  label: "Assign to",
  selected: model.selected,
  query: model.query,
  results: model.results,${values.on("loading") ? `
  loading: true,` : ""}${max === "none" ? "" : `
  max: ${max},`}
  onQuery: (query) => Msg.Queried({ query }),
  onChange: (selected) => Msg.Changed({ selected })${values.on("paste") ? `,
  onPaste: (text) => Msg.Pasted({ text })` : ""}
})`
  }
})
