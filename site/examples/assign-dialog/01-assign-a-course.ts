import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { AssignDialog } from "#ui/assign-dialog"
import { buttonVariants } from "#ui/button"
import type { MultiSelectOption } from "#ui/multi-select"

export const meta = {
  title: "Assign a course",
  about: "The app keeps everything: whether the dialog is open, who is chosen, the due date and reminders. It also counts the people the chosen groups hold, for the summary line. Assign stays disabled until someone is chosen; when the dialog closes, focus goes back to the button that opened it."
}

const directory: ReadonlyArray<MultiSelectOption> = [
  { value: "u-ana", label: "Ana Souza", group: "People", description: "ana.souza@example.com" },
  { value: "u-ben", label: "Ben Okafor", group: "People", description: "ben.okafor@example.com" },
  { value: "u-cai", label: "Cai Lin", group: "People", description: "cai.lin@example.com" },
  { value: "g-ward", label: "Ward 4B", group: "Groups", description: "42 members" },
  { value: "g-night", label: "Night shift", group: "Groups", description: "18 members" }
]

// How many people each choice reaches: one for a person, the members for a group.
const reach: Readonly<Record<string, number>> = { "g-ward": 42, "g-night": 18 }
const peopleIn = (selected: ReadonlyArray<MultiSelectOption>) =>
  selected.reduce((sum, option) => sum + (reach[option.value] ?? 1), 0)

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

const Demo = Html.component({
  name: "ExampleAssignDialog",
  model: Schema.Struct({
    open: Schema.Boolean,
    selected: Schema.Array(Option),
    query: Schema.String,
    due: Schema.NullOr(Schema.Date),
    reminders: Schema.Boolean,
    done: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, selected: [], query: "", due: null, reminders: true, done: "" }),
  update: {
    Opened: ($) => ({ ...$.model, open: true, done: "" }),
    Closed: ($) => ({ ...$.model, open: false }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Dated: ($, { due }) => ({ ...$.model, due }),
    Reminded: ($, { reminders }) => ({ ...$.model, reminders }),
    // A real app sends the assignment here, with `submitting` set until it answers.
    Assigned: ($) => ({
      ...$.model,
      open: false,
      selected: [],
      done: peopleIn($.model.selected) === 1 ? "Assigned to 1 person." : `Assigned to ${peopleIn($.model.selected)} people.`
    })
  },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-2").children(
      h.button
        .class(buttonVariants())
        .attrs({ type: "button", "data-opener": "assign-course" })
        .on("click", Message.Opened())
        .children("Assign Hand hygiene"),
      h.p.class("m-0 text-xs text-muted-foreground").attr("role", "status").children(model.done),
      AssignDialog(h, {
        id: "example-assign-dialog",
        open: model.open,
        course: { title: "Hand hygiene" },
        people: {
          selected: model.selected,
          query: model.query,
          // A small list, so the app filters it here instead of asking a server.
          results: directory.filter((option) => option.label.toLowerCase().includes(model.query.trim().toLowerCase())),
          onQuery: (query) => Message.Queried({ query }),
          onChange: (selected) => Message.Changed({ selected })
        },
        due: model.due ?? undefined,
        onDue: (due) => Message.Dated({ due: due ?? null }),
        reminders: model.reminders,
        onReminders: (reminders) => Message.Reminded({ reminders }),
        summary: { people: peopleIn(model.selected) },
        onSubmit: () => Message.Assigned(),
        onClose: () => Message.Closed(),
        locale: "en-GB"
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "assign-dialog-example" })
