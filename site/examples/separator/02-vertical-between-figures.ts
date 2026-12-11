import type { Html } from "effect/ui/html"
import { Separator } from "#ui/separator"

export const meta = { title: "Vertical, between figures", about: "In a row, a vertical separator stretches to the row's height, so it fits whatever sits beside it." }

const figures = [{ label: "Beds", value: "24" }, { label: "Occupied", value: "21" }, { label: "Discharges today", value: "3" }]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-stretch gap-5 text-[13px]").children(
    figures.flatMap((figure, index) => [
      index === 0 ? null : Separator(h, { props: { orientation: "vertical" } }).key(`separator-${figure.label}`),
      h.div.key(figure.label).class("grid gap-0.5").children(
        h.span.class("text-muted-foreground").children(figure.label),
        h.span.class("text-xl font-semibold tabular-nums").children(figure.value)
      )
    ])
  )
