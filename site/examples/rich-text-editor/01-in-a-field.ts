import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RichTextEditor } from "#ui/rich-text-editor"

export const meta = { title: "With a visible label, keeping what's typed", about: "A visible label names the text through `labelledBy`, a hint describes it, and `Changed` keeps the HTML in the model." }

const Message = UiSchema.TaggedEnum({ Edited: { html: Schema.String, empty: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleRichTextField",
  model: Schema.Struct({ html: Schema.String, empty: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ html: "", empty: true }),
  update: { Edited: (_, { html, empty }) => ({ html, empty }) },
  view: (h, model) =>
    h.div.class("grid w-full gap-3").children(
      // A \`<label>\` can't point at editable text, so the label is a plain element the text names itself by.
      h.div.class("grid gap-1.5").children(
        h.span.attr("id", h.id("label")).class("text-[13px] font-medium").children("Care plan"),
        h.p.attr("id", h.id("hint")).class("m-0 text-xs text-muted-foreground").children("Goals first, then the steps to reach them."),
        RichTextEditor(h, {
          key: "care-plan",
          props: { label: "Care plan", labelledBy: h.id("label"), describedBy: h.id("hint"), placeholder: "Start with the goals…" },
          onEmit: (event) => (event._tag === "Changed" ? Message.Edited({ html: event.content.html, empty: event.content.empty }) : undefined)
        })
      ),
      h.p.class("text-[13px] text-muted-foreground").children(model.empty ? "Nothing written yet." : `${model.html.length} characters of HTML saved.`)
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "rich-text-field" })
