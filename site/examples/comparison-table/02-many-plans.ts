import type { Html } from "effect/ui/html"
import { ComparisonTable } from "#ui/comparison-table"

export const meta = { title: "Five plans, scrolling", about: "Wider than the screen, it scrolls with the feature column fixed; `highlightLabel` names the tinted plan." }

export default <Msg>(h: Html.H<Msg>) =>
  ComparisonTable(h, {
    caption: "Five plans compared",
    plans: ["Starter", "Clinic", "Hospital", "Trust", "Region"],
    highlight: 2,
    highlightLabel: "Most chosen",
    sections: [
      { title: "Scale", rows: [{ feature: "Wards", values: ["1", "5", "25", "100", "Unlimited"] }, { feature: "Staff", values: ["20", "100", "1,000", "5,000", "Unlimited"] }] },
      { title: "Support", rows: [{ feature: "Email", values: [true, true, true, true, true] }, { feature: "Phone, any hour", values: [false, false, true, true, true] }] }
    ]
  })
