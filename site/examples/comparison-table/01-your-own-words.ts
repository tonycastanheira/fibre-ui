import type { Html } from "effect/ui/html"
import { ComparisonTable } from "#ui/comparison-table"

export const meta = { title: "Two options, your own words", about: "Comparing any two things, not only plans; `labels` sets what a screen reader hears for a tick and a dash." }

export default <Msg>(h: Html.H<Msg>) =>
  ComparisonTable(h, {
    caption: "Paper and digital handover compared",
    plans: ["Paper", "Digital"],
    labels: { yes: "Yes", no: "No" },
    sections: [
      {
        title: "Handover",
        rows: [
          { feature: "Works offline", values: [true, true] },
          { feature: "Searchable", values: [false, true] },
          { feature: "Time per patient", values: ["4 min", "2 min"] }
        ]
      }
    ]
  })
