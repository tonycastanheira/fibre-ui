import type { Html } from "effect/ui/html"
import { ActivityFeed } from "#ui/activity-feed"

export const meta = { title: "Links and machine-readable times", about: "An `action` can hold a link to what changed, and `datetime` gives the `<time>` its exact moment." }

export default <Msg>(h: Html.H<Msg>) =>
  ActivityFeed(h, {
    label: "Project history",
    items: [
      { id: "3", actor: "Sam", action: ["moved ", h.a.attr("href", "#rota-plan").class("font-medium text-brand underline-offset-4 hover:underline").children("Rota plan"), " to Review"], time: "5 minutes ago", datetime: "2026-12-11T09:55" },
      { id: "2", actor: "Lena", action: ["uploaded ", h.a.attr("href", "#shift-report").class("font-medium text-brand underline-offset-4 hover:underline").children("shift-report.pdf")], time: "1 hour ago", datetime: "2026-12-11T09:00" },
      { id: "1", actor: "Sam", action: "created the project", time: "Monday", datetime: "2026-12-07" }
    ]
  })
