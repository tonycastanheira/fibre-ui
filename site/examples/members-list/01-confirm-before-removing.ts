import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Button } from "#ui/button"
import { MembersList } from "#ui/members-list"

export const meta = { title: "Confirm before removing", about: "`onRemove` arrives at once, so the app asks first: here a bar under the list names who will go. Once it's answered, focus moves to the heading, as the bar's button is gone." }

// The confirm bar goes away once answered, and its button with it: focus goes to the heading.
const Heading = Html.ref("MembersListConfirmHeading", "h4").at("members-list-confirm")
const toHeading = HtmlCommand.Focus.make({ ref: Heading }).pipe(Command.asNoop)

const Member = Schema.Struct({ id: Schema.String, name: Schema.String, email: Schema.String, role: Schema.String })

const Message = UiSchema.TaggedEnum({ RoleChanged: { id: Schema.String, role: Schema.String }, Asked: { id: Schema.String }, Confirmed: {}, Kept: {} })

const Demo = Html.component({
  name: "ExampleMembersListConfirm",
  model: Schema.Struct({ members: Schema.Array(Member), removing: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({
    removing: null,
    members: [
      { id: "m1", name: "Ana", email: "ana@example.com", role: "admin" },
      { id: "m2", name: "Rui", email: "rui@example.com", role: "member" }
    ]
  }),
  update: {
    RoleChanged: ($, { id, role }) => ({ ...$.model, members: $.model.members.map((member) => (member.id === id ? { ...member, role } : member)) }),
    Asked: ($, { id }) => ({ ...$.model, removing: id }),
    Confirmed: ($) => $.set({ members: $.model.members.filter((member) => member.id !== $.model.removing), removing: null }).run(toHeading),
    Kept: ($) => $.set({ ...$.model, removing: null }).run(toHeading)
  },
  view: (h, model) => {
    const removing = model.members.find((member) => member.id === model.removing)
    return h.div.class("grid w-full max-w-xl gap-3 text-[13px]").children(
      h.h4.ref(Heading).class("m-0 text-sm font-semibold").attr("tabindex", "-1").children("Ward team"),
      MembersList(h, {
        label: "Ward team",
        members: model.members,
        roles: [{ value: "admin", label: "Admin" }, { value: "member", label: "Member" }],
        onRole: (change) => Message.RoleChanged(change),
        onRemove: (id) => Message.Asked({ id })
      }),
      removing === undefined ? "" : h.div.class("flex flex-wrap items-center gap-2 rounded-lg border p-3").attr("role", "alert").children(
        h.span.class("me-auto").children(`Remove ${removing.name} from the team?`),
        Button(h, { variant: "outline", size: "sm" }).on("click", Message.Kept()).children("Keep"),
        Button(h, { variant: "destructive", size: "sm" }).on("click", Message.Confirmed()).children(`Remove ${removing.name}`)
      )
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "members-list-confirm" })
