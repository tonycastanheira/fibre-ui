import type { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"

export const meta = { title: "Disabled", about: "`disabled: true` in the field's `props` disables the control and dims the label and hint. Say why in the hint." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-80").children(
    Field(h, {
      key: "field-disabled",
      props: { disabled: true, described: true },
      view: (field) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Workspace URL"),
          Input(h, { element: field.control(h.input), props: { value: "north-clinic" } }),
          FieldDescription(h, field).children("Only an owner can change the URL.")
        )
    })
  )
