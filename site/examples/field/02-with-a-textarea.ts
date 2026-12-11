import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Textarea } from "#ui/textarea"

export const meta = { title: "With a textarea", about: "`field.control` takes a `Textarea` as it takes an input, so the label, hint and error are tied to it the same way." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Summary = Html.component({ name: "ExampleFieldTextarea", model: Schema.Struct({ summary: Schema.String }), message: Message }).make({
  init: () => ({ summary: "" }),
  update: { Typed: ($, { value }) => $.evolve({ summary: value }) },
  view: (h, model) =>
    h.div.class("w-full max-w-80").children(
      Field(h, {
        props: { invalid: model.summary.length > 140, described: true, filled: model.summary !== "" },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Release summary"),
            field.control(Textarea(h)).value(model.summary).on("input", ({ value }) => Message.Typed({ value })),
            FieldDescription(h, field).children(`${model.summary.length} of 140 characters.`),
            FieldError(h, field)?.children("Shorten it to 140 characters or fewer.")
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Summary(h, { key: "field-with-a-textarea" })
