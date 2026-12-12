import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { MultiSelect, type MultiSelectOption } from "#ui/multi-select"

export const meta = {
  title: "People and groups, searched as you type",
  about: "The app searches in a command and passes `results` and `loading`; the field only draws them. Results come under their `group`. Paste a list of emails separated by commas: `onPaste` gets it, and the app adds the people it knows."
}

const directory: ReadonlyArray<MultiSelectOption> = [
  { value: "u-ana", label: "Ana Souza", group: "People", description: "ana.souza@example.com" },
  { value: "u-ben", label: "Ben Okafor", group: "People", description: "ben.okafor@example.com" },
  { value: "u-cai", label: "Cai Lin", group: "People", description: "cai.lin@example.com" },
  { value: "u-dee", label: "Dee Hart", group: "People", description: "dee.hart@example.com" },
  { value: "u-eli", label: "Eli Moss", group: "People", description: "eli.moss@example.com" },
  { value: "g-ward", label: "Ward 4B", group: "Groups", description: "42 members" },
  { value: "g-night", label: "Night shift", group: "Groups", description: "18 members" },
  { value: "g-new", label: "New starters", group: "Groups", description: "7 members" }
]

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Found: { query: Schema.String, results: Schema.Array(Option) },
  Changed: { selected: Schema.Array(Option) },
  Pasted: { text: Schema.String }
})

// Stands in for a request to the server: answers after a short wait.
const Search = Command.make("example/SearchDirectory", { args: { query: Schema.String } }, ({ query }) =>
  Effect.sleep("400 millis").pipe(
    Effect.as(Message.Found({
      query,
      results: directory.filter((option) =>
        [option.label, option.description ?? ""].some((text) => text.toLowerCase().includes(query.trim().toLowerCase()))
      )
    }))
  ))

const Demo = Html.component({
  name: "ExampleMultiSelectPeople",
  model: Schema.Struct({
    selected: Schema.Array(Option),
    query: Schema.String,
    results: Schema.Array(Option),
    loading: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({ selected: [directory[0]!, directory[5]!], query: "", results: [], loading: false }),
  update: {
    Queried: ($, { query }) =>
      query.trim() === ""
        ? { ...$.model, query, results: [], loading: false }
        : $.set({ ...$.model, query, loading: true }).run(Search.make({ query })),
    // A reply to an older query is dropped.
    Found: ($, { query, results }) => (query === $.model.query ? { ...$.model, results, loading: false } : $.model),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Pasted: ($, { text }) => {
      const emails = text.split(/[,\n]/).map((part) => part.trim().toLowerCase())
      const found = directory.filter((option) =>
        emails.includes(option.description ?? "") && !$.model.selected.some((each) => each.value === option.value)
      )
      return { ...$.model, selected: [...$.model.selected, ...found] }
    }
  },
  view: (h, model) =>
    h.div.class("w-full max-w-md").children(
      MultiSelect(h, {
        id: "example-multi-select-people",
        label: "Assign to",
        selected: model.selected,
        query: model.query,
        results: model.results,
        loading: model.loading,
        onQuery: (query) => Message.Queried({ query }),
        onChange: (selected) => Message.Changed({ selected }),
        onPaste: (text) => Message.Pasted({ text })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "multi-select-people-and-groups" })
