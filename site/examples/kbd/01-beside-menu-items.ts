import type { Html } from "effect/ui/html"
import { KbdGroup } from "#ui/kbd"

export const meta = { title: "Beside actions", about: "Shortcuts at the end of each row, in a smaller `size`, so the action's name reads first." }

const actions = [
  { label: "New invoice", keys: ["Ctrl", "N"] },
  { label: "Duplicate", keys: ["Ctrl", "D"] },
  { label: "Archive", keys: ["Ctrl", "Shift", "A"] }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.ul.class("m-0 grid w-full max-w-64 list-none gap-1 rounded-md border bg-card p-1 text-[13px]").children(
    actions.map((action) =>
      h.li.key(action.label).class("flex items-center justify-between gap-4 rounded-sm px-2 py-1.5").children(
        h.span.children(action.label),
        KbdGroup(h, { keys: action.keys, size: "sm" })
      )
    )
  )
