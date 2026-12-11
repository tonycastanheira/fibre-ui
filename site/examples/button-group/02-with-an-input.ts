import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ButtonGroup } from "#ui/button-group"
import { Input } from "#ui/input"

export const meta = { title: "With an input", about: "An `Input` joins the group like a button does, for a field and the one action that goes with it." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Invite = Html.component({
  name: "ExampleButtonGroupInvite",
  model: Schema.Struct({ email: Schema.String }),
  message: Message
}).make({
  init: () => ({ email: "" }),
  update: { Typed: ($, { value }) => $.evolve({ email: value }) },
  view: (h, model) =>
    ButtonGroup(h, { label: "Invite a teammate" }).children(
      Input(h, { class: "w-56", props: { value: model.email }, onUpdate: ({ value }) => Message.Typed({ value }) })
        .attrs({ type: "email", placeholder: "name@example.com", "aria-label": "Teammate's email" }),
      Button(h, { variant: "outline" }).children("Invite")
    )
})

export default <Msg>(h: Html.H<Msg>) => Invite(h, { key: "button-group-with-an-input" })
