import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { InviteForm, type InviteSubmission } from "#ui/invite-form"
import type { MultiSelectOption } from "#ui/multi-select"

export const meta = {
  title: "On the People page",
  about: "The app searches groups as `onGroupQuery` reports the text, and gets one `onSubmit`. After a send it gives the form a new `id`, which starts it empty, and says who was invited."
}

const groups: ReadonlyArray<MultiSelectOption> = [
  { value: "g-ward", label: "Ward 4B", description: "42 members" },
  { value: "g-night", label: "Night shift", description: "18 members" },
  { value: "g-new", label: "New starters", description: "9 members" }
]

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Invited: { count: Schema.Number }
})

const Demo = Html.component({
  name: "ExampleInviteFormPeoplePage",
  model: Schema.Struct({ query: Schema.String, sends: Schema.Number, invited: Schema.Number }),
  message: Message
}).make({
  init: () => ({ query: "", sends: 0, invited: 0 }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    // A real app sends the invites in a command, and starts afresh when it succeeds.
    Invited: ($, { count }) => ({ query: "", sends: $.model.sends + 1, invited: count })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-2xl gap-3").children(
      InviteForm(h, {
        id: `example-invite-form-${model.sends}`,
        initial: { text: "ana.souza@example.com, ben.okafor@example.com\ncai.lin@example dee.hart@example.com" },
        onSubmit: (submission: InviteSubmission) => Message.Invited({ count: submission.emails.length }),
        onGroupQuery: (query) => Message.Queried({ query }),
        groupResults: groups.filter((group) => group.label.toLowerCase().includes(model.query.trim().toLowerCase()))
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children(
        model.sends === 0 ? "" : model.invited === 1 ? "1 invite sent." : `${model.invited} invites sent.`
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "invite-form-people-page" })
