import { CharacterCount } from "@tiptap/extensions"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import {
  RichText,
  RichTextCommand,
  RichTextEditable,
  RichTextEditorRoot,
  RichTextLinkForm,
  RichTextToolbar,
  RichTextToolButton,
  RichTextToolGroup,
  RichTextToolSeparator
} from "#ui/rich-text-editor"

export const meta = {
  title: "An extension, a counter and a command from outside",
  about:
    "`extensions` adds Tiptap's character limit, the frame shows the count under the text, the toolbar is laid out by hand, and a button outside the editor inserts a template with `RichTextCommand`."
}

const limit = 280

// Made once: the editor reads `extensions` when it starts.
const extensions = [CharacterCount.configure({ limit })]

const Message = UiSchema.TaggedEnum({ InsertedTemplate: {} })

const Demo = Html.component({
  name: "ExampleRichTextCounter",
  model: Schema.Null,
  message: Message
}).make({
  init: () => null,
  update: {
    InsertedTemplate: ($) =>
      $.run(RichTextCommand.make({
        editor: "handover-summary",
        run: (chain) => chain.focus("end").insertContent("<p><strong>Situation:</strong> </p><p><strong>Plan:</strong> </p>")
      }))
  },
  view: (h) =>
    h.div.class("grid w-full gap-2").children(
      RichText(h, {
        key: "summary",
        props: { label: "Handover summary", handle: "handover-summary", extensions },
        view: (editor) => {
          const used = editor.tiptap?.storage.characterCount.characters() ?? 0
          return RichTextEditorRoot(h, editor).children(
            RichTextToolbar(h, editor, {
              tools: ["bold", "italic", "bulletList", "link"],
              view: (toolbar) => [
                RichTextToolGroup(h, toolbar, { value: "text", label: "Text style" }).children(
                  RichTextToolButton(h, toolbar, { tool: "bold" }),
                  RichTextToolButton(h, toolbar, { tool: "italic" })
                ),
                RichTextToolSeparator(h, toolbar),
                RichTextToolGroup(h, toolbar, { value: "blocks" }).children(RichTextToolButton(h, toolbar, { tool: "bulletList" })),
                RichTextToolSeparator(h, toolbar),
                RichTextToolGroup(h, toolbar, { value: "link" }).children(RichTextToolButton(h, toolbar, { tool: "link" }))
              ]
            }),
            RichTextLinkForm(h, editor),
            RichTextEditable(h, editor, { class: "min-h-24" }),
            h.p.class("m-0 border-t px-3 py-1.5 text-end text-xs text-muted-foreground tabular-nums").children(`${used} / ${limit}`)
          )
        }
      }),
      h.button.attr("type", "button").class(buttonVariants({ variant: "outline", size: "sm", class: "justify-self-start" }))
        .on("click", Message.InsertedTemplate())
        .children("Insert the template")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "rich-text-counter" })
