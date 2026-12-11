import type { Html } from "effect/ui/html"
import { JsonViewer } from "#ui/json-viewer"

export const meta = { title: "A list, closed", about: "`open: 0` shows only the count, such as \"[3 items]\", until the reader opens it." }

export default <Msg>(h: Html.H<Msg>) =>
  JsonViewer(h, {
    label: "Search results",
    open: 0,
    value: [
      { id: "doc-1", title: "Handover checklist", score: 0.92 },
      { id: "doc-2", title: "Escalation guide", score: 0.81 },
      { id: "doc-3", title: "Rota rules", score: 0.64 }
    ]
  })
