import { PageHeader } from "../../ui/page-header.ts"
import type { LabelFixture } from "./fixture.ts"

// The header has no words of its own: everything in it is the caller's.
export default {
  component: "page-header",
  english: {},
  view: (h) =>
    PageHeader(h, {
      title: "Lorem",
      description: "Ipsum",
      breadcrumbs: h.nav.attr("aria-label", "Dolor").children("Sit"),
      meta: "Amet",
      actions: h.button.children("Alpha")
    })
} satisfies LabelFixture
