import type { Html } from "effect/ui/html"
import { RichTextEditor } from "#ui/rich-text-editor"

export const meta = { title: "A comment box, fewer buttons", about: "`tools` picks the buttons and their order. The other shortcuts still work." }

export default <Msg>(h: Html.H<Msg>) =>
  RichTextEditor(h, {
    key: "comment",
    props: {
      label: "Comment",
      placeholder: "Add a comment…",
      tools: ["bold", "italic", "link", "bulletList"],
      class: "w-full",
      contentClass: "min-h-20"
    }
  })
