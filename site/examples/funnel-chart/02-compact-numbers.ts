import type { Html } from "effect/ui/html"
import { FunnelChart } from "#ui/funnel-chart"

export const meta = { title: "Compact numbers", about: "Large counts read better shortened: pass `format` an `Intl.NumberFormat` in compact notation." }

const compact = new Intl.NumberFormat("en", { notation: "compact" })

export default <Msg>(h: Html.H<Msg>) =>
  FunnelChart(h, {
    title: "Email campaign",
    summary: "Most opened it; few went on to book.",
    format: (value) => compact.format(value),
    steps: [
      { label: "Sent", value: 184000 },
      { label: "Opened", value: 92500 },
      { label: "Clicked", value: 14800 },
      { label: "Booked", value: 2100 }
    ]
  })
