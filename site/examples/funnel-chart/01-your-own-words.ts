import type { Html } from "effect/ui/html"
import { FunnelChart } from "#ui/funnel-chart"

export const meta = { title: "Your own words", about: "`fromPreviousLabel` rewords the conversion, and the summary can be left out when the title says enough." }

export default <Msg>(h: Html.H<Msg>) =>
  FunnelChart(h, {
    title: "Course completion",
    fromPreviousLabel: (percent) => `${percent} carried on`,
    steps: [
      { label: "Enrolled", value: 420 },
      { label: "Finished module 1", value: 360 },
      { label: "Finished module 2", value: 290 },
      { label: "Passed the assessment", value: 240 }
    ]
  })
