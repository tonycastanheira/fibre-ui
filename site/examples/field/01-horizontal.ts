import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "effect/ui/kit"
import { FieldContent, FieldDescription, FieldLabel, FieldRoot } from "#ui/field"
import { inputVariants } from "#ui/input"

export const meta = { title: "Horizontal", about: "`orientation: \"horizontal\"` puts the label and hint, in a `FieldContent`, at the start and a small control at the end, for a settings row." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Digest = Html.component({ name: "ExampleFieldHorizontal", model: Schema.Struct({ digest: Schema.String }), message: Message }).make({
  init: () => ({ digest: "daily" }),
  update: { Picked: ($, { value }) => $.evolve({ digest: value }) },
  view: (h, model) =>
    h.div.class("w-full max-w-md").children(
      Field(h, {
        props: { described: true },
        view: (field) =>
          FieldRoot(h, field, { orientation: "horizontal" }).children(
            FieldContent(h).children(
              FieldLabel(h, field).children("Email digest"),
              FieldDescription(h, field).children("A summary of new comments on your projects.")
            ),
            field.control(h.select).class(inputVariants({ class: "w-32" }))
              .on("change", ({ value }) => Message.Picked({ value }))
              .children(
                ["daily", "weekly", "never"].map((option) =>
                  h.option.key(option).attr("value", option).selected(model.digest === option).children(option[0]?.toUpperCase() + option.slice(1))
                )
              )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Digest(h, { key: "field-horizontal" })
