import type { Html } from "effect/ui/html"
import { Sparkline } from "#ui/sparkline"

export const meta = { title: "In a table", about: "A trend beside each row's number; the sparkline's name says the trend in words." }

const wards = [
  { name: "Ward A", now: 18, week: [12, 14, 15, 13, 16, 17, 18] },
  { name: "Ward B", now: 9, week: [15, 14, 12, 11, 10, 9, 9] },
  { name: "Ward C", now: 22, week: [20, 21, 19, 22, 23, 21, 22] }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.table.class("w-full text-[13px]").children(
    h.caption.class("sr-only").children("Patients by ward"),
    h.thead.children(h.tr.class("border-b text-left text-muted-foreground").children(
      h.th.attr("scope", "col").class("py-2 font-medium").children("Ward"),
      h.th.attr("scope", "col").class("py-2 text-right font-medium").children("Patients"),
      h.th.attr("scope", "col").class("py-2 text-right font-medium").children("Last 7 days")
    )),
    h.tbody.children(...wards.map((ward) =>
      h.tr.class("border-b last:border-b-0").children(
        h.th.attr("scope", "row").class("py-2 text-left font-normal").children(ward.name),
        h.td.class("py-2 text-right tabular-nums").children(String(ward.now)),
        h.td.class("py-2 text-right").children(Sparkline(h, { label: `${ward.name} patients`, values: ward.week }))
      )
    ))
  )
