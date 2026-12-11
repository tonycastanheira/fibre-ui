import { RichTextEditor, richTextEditorLabels } from "../../ui/rich-text-editor.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "rich-text-editor",
  english: richTextEditorLabels,
  view: (h, labels) =>
    RichTextEditor(h, {
      key: "fixture",
      props: { label: "Notes", labels },
      onEmit: () => undefined
    })
} satisfies LabelFixture
