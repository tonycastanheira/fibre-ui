import type { Html } from "effect/ui/html"
import { StatusDot } from "#ui/status-dot"

export const meta = { title: "Dot only", about: "`hideLabel` shows only the dot where space is short, such as beside a name; a screen reader still hears the word." }

const staff = [
  { name: "Ana", tone: "online", status: "On shift" },
  { name: "Rui", tone: "away", status: "On a break" },
  { name: "Lea", tone: "offline", status: "Off today" }
] as const

export default <Msg>(h: Html.H<Msg>) =>
  h.ul.class("m-0 grid w-full max-w-56 list-none gap-2 p-0 text-[13px]").attr("aria-label", "Staff").children(
    ...staff.map((person) =>
      h.li.class("flex items-center justify-between gap-3").children(
        h.span.children(person.name),
        StatusDot(h, { tone: person.tone, label: person.status, hideLabel: true })
      )
    )
  )
