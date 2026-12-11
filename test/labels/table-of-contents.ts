import { TableOfContents } from "../../ui/table-of-contents.ts"
import type { LabelFixture } from "./fixture.ts"

// It takes its one piece of text through `label`, whose English default is
// "On this page"; it has no `labels` option.
export default {
  component: "table-of-contents",
  english: { label: "On this page" },
  view: (h, labels) =>
    TableOfContents(h, {
      label: labels.label,
      items: [{ id: "a", label: "Introdução" }, { id: "b", label: "Exemplos", level: 3 }],
      active: "a"
    })
} satisfies LabelFixture
