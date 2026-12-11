import type { Html } from "effect/ui/html"
import { BulletChart } from "#ui/bullet-chart"

export const meta = { title: "Ahead of target, in your words", about: "The bar can pass the line; `targetLabel` changes the word read and shown before the target." }

export default <Msg>(h: Html.H<Msg>) =>
  BulletChart(h, {
    label: "Staff trained",
    value: 46,
    target: 40,
    max: 50,
    ranges: [25, 40],
    targetLabel: "goal",
    format: (value) => `${value} people`
  })
