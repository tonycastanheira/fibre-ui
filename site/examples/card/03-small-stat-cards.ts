import type { Html } from "effect/ui/html"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#ui/card"

export const meta = { title: "Small stat cards", about: "`size: \"sm\"` and `variant: \"muted\"` for a row of figures on a dashboard. Each title is still a heading." }

const stats = [
  { label: "Open shifts", value: "2", note: "Next 7 days" },
  { label: "Leave requests", value: "5", note: "Awaiting review" },
  { label: "Cover rate", value: "94%", note: "Up from 89%" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-2xl gap-3 sm:grid-cols-3").children(
    ...stats.map((stat) =>
      Card(h, { size: "sm", variant: "muted" }).key(stat.label).children(
        CardHeader(h).children(
          CardTitle(h, { headingLevel: 4, class: "font-medium text-muted-foreground" }).children(stat.label),
          CardDescription(h).children(stat.note)
        ),
        CardContent(h).children(h.p.class("m-0 text-2xl font-semibold tabular-nums").children(stat.value))
      )
    )
  )
