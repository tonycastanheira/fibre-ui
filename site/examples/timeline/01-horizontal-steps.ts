import type { Html } from "effect/ui/html"
import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator, TimelineTime, TimelineTitle } from "#ui/timeline"

export const meta = { title: "Along one row", about: "`orientation: \"horizontal\"` lays a short sequence out across the page, such as where an order has got to." }

const steps = [
  { id: "ordered", title: "Ordered", time: "2026-12-08", when: "8 Dec", tone: "success" as const },
  { id: "packed", title: "Packed", time: "2026-12-09", when: "9 Dec", tone: "success" as const },
  { id: "shipped", title: "On its way", time: "2026-12-10", when: "10 Dec", tone: "brand" as const },
  { id: "delivered", title: "Delivered", time: "2026-12-12", when: "Due 12 Dec", tone: "default" as const }
]

export default <Msg>(h: Html.H<Msg>) =>
  Timeline(h, { orientation: "horizontal", class: "w-full max-w-xl" }).attr("aria-label", "Order progress").children(
    steps.map((step) =>
      TimelineItem(h).key(step.id).children(
        TimelineSeparator(h).children(TimelineDot(h, { tone: step.tone }), TimelineConnector(h)),
        TimelineContent(h).children(
          TimelineTitle(h).children(step.title),
          TimelineTime(h).attr("datetime", step.time).children(step.when)
        )
      )
    )
  )
