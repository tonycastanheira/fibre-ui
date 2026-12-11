import type { Html } from "effect/ui/html"
import {
  Timeline,
  TimelineBody,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle
} from "#ui/timeline"

export const meta = { title: "Who did what", about: "An `avatar` marker shows the person behind each entry. Unlike a dot, it is read out, so it needs a name." }

const notes = [
  { id: "n3", who: "Priya", initials: "PR", title: "Changed the dressing", time: "2026-12-11T14:10", when: "14:10", body: "Wound clean and healing." },
  { id: "n2", who: "Ben", initials: "BE", title: "Gave pain relief", time: "2026-12-11T10:30", when: "10:30", body: "Paracetamol, 1 g by mouth." },
  { id: "n1", who: "Priya", initials: "PR", title: "Morning check", time: "2026-12-11T08:00", when: "08:00", body: "Observations normal." }
]

export default <Msg>(h: Html.H<Msg>) =>
  Timeline(h, { class: "w-full max-w-md" }).attr("aria-label", "Care notes today").children(
    notes.map((note) =>
      TimelineItem(h).key(note.id).children(
        TimelineSeparator(h).children(
          TimelineDot(h, { variant: "avatar" }).attrs({ role: "img", "aria-label": note.who }).children(
            h.span.class("flex size-full items-center justify-center text-[10px] font-medium").attr("aria-hidden", "true").children(note.initials)
          ),
          TimelineConnector(h)
        ),
        TimelineContent(h).children(
          TimelineHeader(h).children(
            TimelineTitle(h).children(note.title),
            TimelineTime(h).attr("datetime", note.time).children(note.when)
          ),
          TimelineBody(h).children(note.body)
        )
      )
    )
  )
