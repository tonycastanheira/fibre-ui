import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input } from "#ui/input"

export const meta = { title: "Invalid", about: "`aria-invalid=\"true\"` turns the border red; `aria-describedby` points at the words that say why." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Postcode = Html.component({ name: "ExampleInputInvalid", model: Schema.Struct({ postcode: Schema.String }), message: Message }).make({
  init: () => ({ postcode: "SW1A" }),
  update: { Typed: ($, { value }) => $.evolve({ postcode: value }) },
  view: (h, model) => {
    const invalid = !/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(model.postcode.trim())
    return h.div.class("grid w-full max-w-72 gap-1.5 text-[13px]").children(
      h.label.attr("for", "input-invalid-postcode").class("font-medium").children("Postcode"),
      Input(h, { props: { value: model.postcode }, onUpdate: ({ value }) => Message.Typed({ value }) }).attrs({
        id: "input-invalid-postcode",
        autocomplete: "postal-code",
        "aria-invalid": invalid ? "true" : undefined,
        "aria-describedby": invalid ? "input-invalid-postcode-error" : undefined
      }),
      invalid
        ? h.p.attr("id", "input-invalid-postcode-error").class("m-0 text-xs font-medium text-destructive").children("Enter a full postcode, such as SW1A 1AA.")
        : null
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Postcode(h, { key: "input-invalid" })
