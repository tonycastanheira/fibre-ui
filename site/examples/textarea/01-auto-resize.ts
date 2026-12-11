import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Textarea } from "#ui/textarea"

export const meta = { title: "Grows with the text", about: "`autoResize: true` grows the box as lines are added. A `max-h-*` class makes a long text scroll instead." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Note = Html.component({ name: "ExampleTextareaAutoResize", model: Schema.Struct({ note: Schema.String }), message: Message }).make({
  init: () => ({ note: "Bay 3 needs a new call bell.\nPharmacy delivery due at 14:00." }),
  update: { Typed: ($, { value }) => $.evolve({ note: value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-80 gap-1.5 text-[13px]").children(
      h.label.attr("for", "textarea-auto-resize-note").class("font-medium").children("Handover note"),
      Textarea(h, { autoResize: true, class: "max-h-48" })
        .attr("id", "textarea-auto-resize-note")
        .value(model.note)
        .on("input", ({ value }) => Message.Typed({ value }))
    )
})

export default <Msg>(h: Html.H<Msg>) => Note(h, { key: "textarea-auto-resize" })
