import type { Html } from "effect/ui/html"
import { ChartFigure } from "#ui/chart"

export const meta = { title: "A chart of your own", about: "`ChartFigure` gives your own drawing the same title, summary and \"Show data\" table as every Fibre chart." }

const wards = [{ label: "Ward A", value: 84 }, { label: "Ward B", value: 97 }, { label: "Ward C", value: 62 }]

export default <Msg>(h: Html.H<Msg>) =>
  ChartFigure(h, {
    title: "Bed occupancy",
    summary: "Ward B is nearly full; Ward C has room.",
    kind: "horizontal-bar",
    viewBox: "0 0 640 108",
    drawing: wards.flatMap((ward, index) => [
      h.svgText.attrs({ x: "0", y: String(index * 36 + 22), fill: "var(--muted-foreground)", "font-size": "12" }).children(ward.label),
      h.rect.attrs({ x: "72", y: String(index * 36 + 8), width: String(ward.value * 5), height: "20", rx: "2", fill: "var(--chart-1)" }),
      h.svgText.attrs({ x: String(80 + ward.value * 5), y: String(index * 36 + 22), fill: "var(--foreground)", "font-size": "12" }).children(`${ward.value}%`)
    ]),
    table: { columns: ["", "Occupancy"], rows: wards.map((ward) => ({ label: ward.label, cells: [`${ward.value}%`] })) }
  })
