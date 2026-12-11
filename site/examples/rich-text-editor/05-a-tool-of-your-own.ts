import type { Html } from "effect/ui/html"
import { Minus, PenLine } from "lucide"
import {
  RichText,
  type RichTextCustomToolOptions,
  RichTextEditable,
  RichTextEditorRoot,
  RichTextLinkForm,
  RichTextToolbar
} from "#ui/rich-text-editor"

export const meta = {
  title: "Tools of your own",
  about: "Drawn from its parts, the toolbar takes tools of your own beside the built-in ones: each runs a Tiptap command, and can be disabled from the editor's state."
}

// Defined once, outside the view.
const signOff: RichTextCustomToolOptions = {
  value: "sign-off",
  label: "Add sign-off",
  icon: PenLine,
  run: (chain) => chain.insertContent("<p>Seen on the ward round.</p>")
}

const divider: RichTextCustomToolOptions = {
  value: "divider",
  label: "Divider",
  icon: Minus,
  run: (chain) => chain.setHorizontalRule(),
  // Not inside a code block: a divider would split it.
  disabled: (editor) => editor.isActive("codeBlock")
}

export default <Msg>(h: Html.H<Msg>) =>
  RichText(h, {
    key: "ward-round",
    props: { label: "Ward round note", placeholder: "What was seen and agreed…" },
    view: (editor) =>
      RichTextEditorRoot(h, editor, { class: "w-full" }).children(
        RichTextToolbar(h, editor, { tools: ["bold", "italic", "bulletList", "codeBlock", "link", signOff, divider] }),
        RichTextLinkForm(h, editor),
        RichTextEditable(h, editor, { class: "min-h-24" })
      )
  })
