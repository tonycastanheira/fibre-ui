import type { Html } from "effect/ui/html"
import { Heatmap } from "#ui/heatmap"

export const meta = { title: "Shade only, in another colour", about: "`showValues: false` hides the numbers, which are still read out, and `color` picks the shade." }

export default <Msg>(h: Html.H<Msg>) =>
  Heatmap(h, {
    title: "Calls by ward and shift",
    summary: "Ward B's nights are the busiest.",
    showValues: false,
    color: "var(--chart-2)",
    rows: ["Ward A", "Ward B", "Ward C"],
    columns: ["Early", "Late", "Night"],
    values: [[12, 9, 4], [10, 14, 21], [6, 7, 5]]
  })
