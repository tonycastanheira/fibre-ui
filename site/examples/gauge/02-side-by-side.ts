import type { Html } from "effect/ui/html"
import { Gauge } from "#ui/gauge"

export const meta = { title: "Side by side", about: "A row of gauges for related numbers, each named and read out on its own." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap justify-around gap-6").children(
    Gauge(h, { label: "CPU", value: 34, max: 100, format: (value) => `${value}%` }),
    Gauge(h, { label: "Memory", value: 71, max: 100, format: (value) => `${value}%` }),
    Gauge(h, { label: "Queue", value: 120, max: 500, format: (value) => `${value} jobs` })
  )
