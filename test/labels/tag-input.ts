import { TagInput } from "../../ui/tag-input.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// It takes its text through `placeholder`, `fullPlaceholder` and
// `removeLabel`, not `labels`. These are their English defaults. Drawn twice:
// the hint at the limit only shows once the tags are full.
const english = {
  placeholder: "Add a tag",
  fullPlaceholder: "Remove a tag to add another",
  removeLabel: (tag: string) => `Remove ${tag}`
}

export default {
  component: "tag-input",
  english,
  view: (h, labels: typeof english) =>
    h.div.children(
      ...[undefined, 1].map((max) =>
        TagInput(h, {
          label: "Etiquetas",
          tags: ["física"],
          draft: "",
          onDraft: () => noop,
          onAdd: () => noop,
          onRemove: () => noop,
          max,
          placeholder: labels.placeholder,
          fullPlaceholder: labels.fullPlaceholder,
          removeLabel: labels.removeLabel
        })
      )
    )
} satisfies LabelFixture
