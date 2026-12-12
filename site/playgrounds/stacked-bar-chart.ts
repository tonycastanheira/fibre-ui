import { StackedBarChart } from "#ui/stacked-bar-chart"
import { options, playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const

const categories = [
  { id: "induction", label: "Induction" },
  { id: "safeguarding", label: "Safeguarding adults and children" },
  { id: "manual", label: "Moving and handling" }
]

const series = [
  { id: "not-started", label: "Not started", values: [3, 14, 9] },
  { id: "in-progress", label: "In progress", values: [11, 22, 6] },
  { id: "done", label: "Done", values: [48, 19, 37] }
]

export default playground({
  name: "stacked-bar-chart",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "toggle", name: "percent", label: "Percent", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Course completion" }
  ],
  render: (h, controls) =>
    StackedBarChart(h, {
      label: controls.text("label"),
      categories,
      series,
      orientation: orientations.find((each) => each === controls.text("orientation")),
      percent: controls.on("percent")
    }),
  code: (controls) => {
    const given = options({ orientation: controls.text("orientation"), percent: controls.on("percent") }, { orientation: "horizontal" })
    return `StackedBarChart(h, {
  label: ${JSON.stringify(controls.text("label"))},
  categories: [
    { id: "induction", label: "Induction" },
    { id: "safeguarding", label: "Safeguarding adults and children" },
    { id: "manual", label: "Moving and handling" }
  ],
  series: [
    { id: "not-started", label: "Not started", values: [3, 14, 9] },
    { id: "in-progress", label: "In progress", values: [11, 22, 6] },
    { id: "done", label: "Done", values: [48, 19, 37] }
  ]${given === "" ? "" : `,\n  ${given.slice(2, -2)}`}
})`
  }
})
