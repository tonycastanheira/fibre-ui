import type { Html } from "effect/ui/html"
import { axisGutter, axisLabel, ChartFigure, chartNudge } from "#ui/chart"

export const meta = {
  title: "A chart of your own",
  about:
    "`ChartFigure` gives your own drawing the same title, summary and \"Show data\" table as every Fibre chart. Its text stays 12px at any width: the names sit in a gutter beside the drawing, and `chartNudge` keeps each value a few pixels from its bar."
}

const wards = [{ label: "Ward A", value: 84 }, { label: "Ward B", value: 97 }, { label: "Ward C", value: 62 }]

// Each row is 44 units tall, its bar 20; the widest bar, 100%, ends at 560, leaving room for its value.
const row = 44
const middle = (index: number) => index * row + row / 2

export default <Msg>(h: Html.H<Msg>) =>
  ChartFigure(h, {
    title: "Bed occupancy",
    summary: "Ward B is nearly full; Ward C has room.",
    kind: "horizontal-bar",
    viewBox: `0 0 640 ${wards.length * row}`,
    gutters: { left: axisGutter(wards.map((ward) => ward.label)) },
    drawing: wards.flatMap((ward, index) => [
      axisLabel(h, { axis: "y", x: 0, y: middle(index) }).children(ward.label),
      h.rect.attrs({ x: "0", y: String(middle(index) - 10), width: String(ward.value * 5.6), height: "20", rx: "2", fill: "var(--chart-1)" }),
      h.svgText
        .attrs({ x: String(ward.value * 5.6), y: String(middle(index)), "dominant-baseline": "central", fill: "var(--foreground)" })
        .style({ translate: chartNudge({ x: 6 }) })
        .children(`${ward.value}%`)
    ]),
    table: { columns: ["", "Occupancy"], rows: wards.map((ward) => ({ label: ward.label, cells: [`${ward.value}%`] })) }
  })
