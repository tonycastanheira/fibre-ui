import type { Html } from "effect/ui/html"
import { JsonViewer } from "#ui/json-viewer"

export const meta = { title: "In a fixed height", about: "A `class` with a maximum height keeps a large value from pushing the page down; it scrolls inside." }

export default <Msg>(h: Html.H<Msg>) =>
  JsonViewer(h, {
    label: "Audit events",
    open: 2,
    class: "max-h-48",
    value: Array.from({ length: 12 }, (_, index) => ({ event: index % 2 === 0 ? "sign-in" : "export", at: `2026-12-${String(index + 1).padStart(2, "0")}T08:00:00Z` }))
  })
