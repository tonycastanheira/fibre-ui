import type { Html } from "effect/ui/html"
import { FeatureGrid } from "#ui/feature-grid"

export const meta = { title: "Four columns, no icons", about: "`columns: 4` for many short points; with no heading above it, `label` names the list." }

export default <Msg>(h: Html.H<Msg>) =>
  FeatureGrid(h, {
    columns: 4,
    headingLevel: 4,
    label: "What's included",
    items: [
      { title: "Reports", description: "Occupancy and staffing by ward." },
      { title: "Exports", description: "Every table as a spreadsheet." },
      { title: "Roles", description: "Managers, staff and viewers." },
      { title: "Audit log", description: "Who changed what, and when." }
    ]
  })
