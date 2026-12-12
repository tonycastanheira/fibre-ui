import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { MembersList } from "#ui/members-list"

export const meta = { title: "In another language", about: "`labels` replaces \"Invited\", \"(you)\", \"Remove\" and the names of the pickers and buttons; the roles bring their own words." }

const Member = Schema.Struct({ id: Schema.String, name: Schema.String, email: Schema.String, role: Schema.String, invited: Schema.Boolean })

const Message = UiSchema.TaggedEnum({ RoleChanged: { id: Schema.String, role: Schema.String }, Removed: { id: Schema.String } })

const Demo = Html.component({ name: "ExampleMembersListLabels", model: Schema.Struct({ members: Schema.Array(Member) }), message: Message }).make({
  init: () => ({
    members: [
      { id: "p1", name: "Marta", email: "marta@example.com", role: "owner", invited: false },
      { id: "p2", name: "Tiago", email: "tiago@example.com", role: "member", invited: true }
    ]
  }),
  update: {
    RoleChanged: ($, { id, role }) => ({ members: $.model.members.map((member) => (member.id === id ? { ...member, role } : member)) }),
    Removed: ($, { id }) => ({ members: $.model.members.filter((member) => member.id !== id) })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-xl").attr("lang", "pt").children(
      MembersList(h, {
        label: "Membros da equipa",
        you: "p1",
        labels: {
          invited: "Convidado",
          you: "(você)",
          remove: "Remover",
          removeMember: ({ name }) => `Remover ${name}`,
          roleFor: ({ name }) => `Função de ${name}`
        },
        members: model.members,
        roles: [{ value: "owner", label: "Proprietário" }, { value: "member", label: "Membro" }],
        onRole: (change) => Message.RoleChanged(change),
        onRemove: (id) => Message.Removed({ id })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "members-list-labels" })
