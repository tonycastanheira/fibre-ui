import type { Html } from "effect/ui/html"
import { FeatureGrid } from "#ui/feature-grid"

export const meta = { title: "Two columns, with links", about: "`columns: 2` for fewer, longer cards; each `href` ends the card in a link whose `linkLabel` says where it goes." }

export default <Msg>(h: Html.H<Msg>) =>
  FeatureGrid(h, {
    columns: 2,
    headingLevel: 4,
    items: [
      { title: "Rotas", description: "Plan shifts a month ahead and see gaps before they happen.", href: "#rotas", linkLabel: "How rotas work" },
      { title: "Handover", description: "A checklist for every patient, signed off at the bedside.", href: "#handover", linkLabel: "See the handover checklist" }
    ]
  })
