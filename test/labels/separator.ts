import { Separator } from "../../ui/separator.ts"
import type { LabelFixture } from "./fixture.ts"

// No words of its own: a `label` separator shows only the caller's children.
export default {
  component: "separator",
  english: {},
  view: (h) => h.div.children(Separator(h), Separator(h, { variant: "label" }).children("ou"))
} satisfies LabelFixture
