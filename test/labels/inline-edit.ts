import { InlineEdit, inlineEditLabels } from "../../ui/inline-edit.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "inline-edit",
  english: inlineEditLabels,
  view: (h, labels) =>
    InlineEdit(h, {
      key: "labels-inline-edit",
      label: "Título",
      value: "",
      editing: false,
      draft: "",
      onEdit: noop,
      onDraft: () => noop,
      onSave: noop,
      onCancel: noop,
      labels
    })
} satisfies LabelFixture
