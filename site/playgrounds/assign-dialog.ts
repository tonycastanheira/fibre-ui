import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AssignDialog } from "#ui/assign-dialog"
import { buttonVariants } from "#ui/button"
import type { MultiSelectOption } from "#ui/multi-select"
import { playground } from "../playground.ts"

const directory: ReadonlyArray<MultiSelectOption> = [
  { value: "u-ana", label: "Ana Souza", group: "People", description: "ana.souza@example.com" },
  { value: "u-ben", label: "Ben Okafor", group: "People", description: "ben.okafor@example.com" },
  { value: "g-ward", label: "Ward 4B", group: "Groups", description: "42 members" },
  { value: "g-night", label: "Night shift", group: "Groups", description: "18 members" }
]

const reach: Readonly<Record<string, number>> = { "g-ward": 42, "g-night": 18 }
const peopleIn = (selected: ReadonlyArray<MultiSelectOption>) =>
  selected.reduce((sum, option) => sum + (reach[option.value] ?? 1), 0)

const counts = ["0", "1", "3"] as const
const locales = ["en-GB", "en-US"] as const

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) },
  Dated: { due: Schema.NullOr(Schema.Date) },
  Reminded: { reminders: Schema.Boolean },
  Assigned: {}
})

const inTwoWeeks = () => {
  const today = new Date()
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14)
}

// The preview keeps what the app would: whether the dialog is open, who is
// chosen, the date and reminders. The options under test come as props.
const Demo = Html.component({
  name: "PlaygroundAssignDialog",
  props: Schema.Struct({
    title: Schema.String,
    start: Schema.Number,
    dated: Schema.Boolean,
    submitting: Schema.Boolean,
    error: Schema.Boolean,
    locale: Schema.String
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    selected: Schema.Array(Option),
    query: Schema.String,
    due: Schema.NullOr(Schema.Date),
    reminders: Schema.Boolean
  }),
  message: Message
}).make({
  init: ($) => ({
    open: false,
    selected: directory.slice(0, $.props.start),
    query: "",
    due: $.props.dated ? inTwoWeeks() : null,
    reminders: true
  }),
  update: {
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => ({ ...$.model, open: false }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Dated: ($, { due }) => ({ ...$.model, due }),
    Reminded: ($, { reminders }) => ({ ...$.model, reminders }),
    Assigned: ($) => ({ ...$.model, open: false })
  },
  view: (h, model) =>
    h.div.children(
      h.button
        .class(buttonVariants())
        .attrs({ type: "button", "data-opener": "playground-assign" })
        .on("click", Message.Opened())
        .children("Open the assign dialog"),
      AssignDialog(h, {
        id: "playground-assign-dialog",
        open: model.open,
        course: { title: h.props.title },
        people: {
          selected: model.selected,
          query: model.query,
          results: directory.filter((option) => option.label.toLowerCase().includes(model.query.trim().toLowerCase())),
          onQuery: (query) => Message.Queried({ query }),
          onChange: (selected) => Message.Changed({ selected })
        },
        due: model.due ?? undefined,
        onDue: (due) => Message.Dated({ due: due ?? null }),
        reminders: model.reminders,
        onReminders: (reminders) => Message.Reminded({ reminders }),
        summary: { people: peopleIn(model.selected) },
        submitting: h.props.submitting,
        error: h.props.error ? "The assignment could not be saved. Try again." : undefined,
        onSubmit: () => Message.Assigned(),
        onClose: () => Message.Closed(),
        locale: h.props.locale
      })
    )
})

export default playground({
  name: "assign-dialog",
  controls: [
    { kind: "text", name: "title", label: "Course title", initial: "Hand hygiene" },
    { kind: "choice", name: "start", label: "Chosen at first", options: counts, initial: "3" },
    { kind: "toggle", name: "dated", label: "Due date", initial: true },
    { kind: "toggle", name: "submitting", label: "Submitting", initial: false },
    { kind: "toggle", name: "error", label: "Error", initial: false },
    { kind: "choice", name: "locale", label: "Locale", options: locales, initial: "en-GB" }
  ],
  render: (h, values) => {
    const start = Number(values.text("start"))
    const dated = values.on("dated")
    return Demo(h, {
      // A new key when the starting state changes starts the preview again.
      key: `assign-dialog-playground-${start}-${dated}`,
      props: {
        title: values.text("title"),
        start,
        dated,
        submitting: values.on("submitting"),
        error: values.on("error"),
        locale: values.text("locale")
      }
    })
  },
  code: (values) =>
    `AssignDialog(h, {
  id: "assign",
  open: model.open,
  course: { title: ${JSON.stringify(values.text("title"))} },
  people: {
    selected: model.selected,
    query: model.query,
    results: model.results,
    onQuery: (query) => Msg.Queried({ query }),
    onChange: (selected) => Msg.Changed({ selected })
  },
  due: model.due,
  onDue: (due) => Msg.Dated({ due }),
  reminders: model.reminders,
  onReminders: (reminders) => Msg.Reminded({ reminders }),
  summary: { people: model.peopleCount },${values.on("submitting") ? `
  submitting: true,` : ""}${values.on("error") ? `
  error: "The assignment could not be saved. Try again.",` : ""}
  onSubmit: () => Msg.Assigned(),
  onClose: () => Msg.Closed(),
  locale: ${JSON.stringify(values.text("locale"))}
})`
})
