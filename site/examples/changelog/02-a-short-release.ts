import type { Html } from "effect/ui/html"
import { Changelog } from "#ui/changelog"

export const meta = { title: "Fixes and removals", about: "Each change is tagged in words. The version's heading links to its own anchor, here `#v3-1-1`." }

export default <Msg>(h: Html.H<Msg>) =>
  Changelog(h, {
    headingLevel: 3,
    class: "w-full",
    releases: [
      {
        version: "3.1.1",
        date: "2026-11-04",
        dateLabel: "4 November 2026",
        changes: [
          { kind: "fixed", text: "Rotas printed on A4 no longer cut off Sunday." },
          { kind: "removed", text: "The old CSV export. Use Export → CSV instead." }
        ]
      }
    ]
  })
