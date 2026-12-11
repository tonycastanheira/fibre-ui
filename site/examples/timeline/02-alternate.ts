import type { Html } from "effect/ui/html"
import {
  Timeline,
  TimelineBody,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineOpposite,
  TimelineSeparator,
  TimelineTitle
} from "#ui/timeline"

export const meta = { title: "Alternating sides", about: "`align: \"alternate\"` switches sides each entry, with the time in a `TimelineOpposite` across the line." }

const milestones = [
  { id: "kickoff", title: "Project starts", body: "Wards 4A and 4B join the pilot.", when: "January" },
  { id: "training", title: "Staff trained", body: "Forty nurses complete the course.", when: "March" },
  { id: "review", title: "First review", body: "Falls down by a fifth.", when: "June" },
  { id: "rollout", title: "Hospital-wide", body: "Every ward uses the new checklist.", when: "October" }
]

export default <Msg>(h: Html.H<Msg>) =>
  Timeline(h, { align: "alternate", class: "w-full max-w-lg" }).attr("aria-label", "Pilot milestones").children(
    milestones.map((milestone) =>
      TimelineItem(h).key(milestone.id).children(
        TimelineOpposite(h).children(milestone.when),
        TimelineSeparator(h).children(TimelineDot(h, { tone: "brand" }), TimelineConnector(h)),
        TimelineContent(h).children(TimelineTitle(h).children(milestone.title), TimelineBody(h).children(milestone.body))
      )
    )
  )
