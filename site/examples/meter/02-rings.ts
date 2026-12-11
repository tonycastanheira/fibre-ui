import type { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"
import { MeterLabel, MeterRing, MeterValue } from "#ui/meter"

export const meta = { title: "Rings side by side", about: "`MeterRing` for a summary row on a dashboard, with `valueText` where a percentage isn't the clearest way to say it." }

const goals = [
  { name: "Training", value: 18, max: 20, valueText: "18/20" },
  { name: "Appraisals", value: 64, max: 100, valueText: undefined },
  { name: "Audits", value: 3, max: 12, valueText: "3/12" }
] as const

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap gap-6").children(
    ...goals.map((goal) =>
      Meter(h, {
        key: `meter-rings-${goal.name}`,
        props: { value: goal.value, max: goal.max, valueText: goal.valueText },
        view: (meter) =>
          MeterRing(h, meter).children(
            MeterValue(h, meter, { class: "text-lg font-semibold text-foreground" }),
            MeterLabel(h, meter, { class: "text-xs font-normal text-muted-foreground" }).children(goal.name)
          )
      })
    )
  )
