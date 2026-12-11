import type { Html } from "effect/ui/html"
import { Changelog } from "#ui/changelog"

export const meta = { title: "Written notes", about: "`changes` can be any markup instead of a tagged list, such as a paragraph or rendered Markdown." }

export default <Msg>(h: Html.H<Msg>) =>
  Changelog(h, {
    headingLevel: 3,
    class: "w-full",
    releases: [
      {
        version: "3.2.0",
        date: "2026-11-20",
        dateLabel: "20 November 2026",
        title: "Reminders that stop on their own",
        changes: h.p.class("m-0 leading-relaxed text-muted-foreground").children(
          "Payment reminders now stop the moment an invoice is paid, even part-paid. You no longer need to cancel them by hand."
        )
      }
    ]
  })
