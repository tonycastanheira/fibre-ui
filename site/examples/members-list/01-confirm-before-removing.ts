import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { MembersList } from "#ui/members-list"

export const meta = { title: "Confirm before removing", about: "`onRemove` arrives at once, so the app asks first: here a bar under the list names who will go." }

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
    Confirmed: ($) => ({ members: $.model.members.filter((member) => member.id !== $.model.removing), removing: null }),
    Kept: ($) => ({ ...$.model, removing: null })
  },
  view: (h, model) => {
    const removing = model.members.find((member) => member.id === model.removing)
    return h.div.class("grid w-full max-w-xl gap-3 text-[13px]").children(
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
