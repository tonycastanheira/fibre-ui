import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Textarea } from "#ui/textarea"

export const meta = { title: "Invalid", about: "`aria-invalid=\"true\"` turns the border red; the message under it, linked with `aria-describedby`, says what to fix." }

const minimum = 20

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Report = Html.component({ name: "ExampleTextareaInvalid", model: Schema.Struct({ text: Schema.String }), message: Message }).make({
  init: () => ({ text: "Broken" }),
  update: { Typed: ($, { value }) => $.evolve({ text: value }) },
  view: (h, model) => {
    const invalid = model.text.trim().length < minimum
    return h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
      h.label.attr("for", "textarea-invalid-report").class("font-medium").children("What went wrong?"),
      Textarea(h)
        .attrs({
          id: "textarea-invalid-report",
          "aria-invalid": invalid ? "true" : undefined,
          "aria-describedby": invalid ? "textarea-invalid-report-error" : undefined
        })
        .value(model.text)
        .on("input", ({ value }) => Message.Typed({ value })),
      invalid
        ? h.p.attr("id", "textarea-invalid-report-error").class("m-0 text-xs font-medium text-destructive").children(`Write at least ${minimum} characters.`)
        : null
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Report(h, { key: "textarea-invalid" })
