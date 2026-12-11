import type { Html } from "effect/ui/html"
import { RichTextEditor } from "#ui/rich-text-editor"

export const meta = { title: "Read-only", about: "`editable: false` keeps the text focusable to read and copy, says `aria-readonly`, and disables the toolbar." }

export default <Msg>(h: Html.H<Msg>) =>
  RichTextEditor(h, {
    key: "signed-off",
    props: {
      label: "Signed-off plan",
      editable: false,
      content: "<h3>Discharge plan</h3><p>Home on <strong>Friday</strong> with district nurse visits twice a week.</p><ol><li><p>Book transport</p></li><li><p>Order dressings</p></li></ol>",
      class: "w-full"
    }
  })
