import { CodeBlock, codeBlockLabels } from "../../ui/code-block.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "code-block",
  english: codeBlockLabels,
  // One with a title and one without, for both names of the copy button.
  view: (h, labels) =>
    h.div.children(
      CodeBlock(h, { key: "named", code: "bun add fibre-ui", title: "Terminal", labels }),
      CodeBlock(h, { key: "plain", code: "ls", labels })
    )
} satisfies LabelFixture
