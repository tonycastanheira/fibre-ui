import type { Html } from "effect/ui/html"
import { Sparkline } from "#ui/sparkline"

export const meta = { title: "Sizes and colours", about: "`width`, `height` and `color` fit it to the space beside a number, from a table cell to a stat card." }

const values = [8, 12, 9, 14, 18, 16, 22, 24]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap items-end gap-6").children(
    Sparkline(h, { label: "Bookings, small", values, width: 64, height: 20 }),
    Sparkline(h, { label: "Bookings, default", values, color: "var(--chart-2)" }),
    Sparkline(h, { label: "Bookings, large", values, width: 180, height: 48, kind: "bars", color: "var(--chart-3)" })
  )
