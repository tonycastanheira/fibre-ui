import type { Html } from "effect/ui/html"
import { VirtualList } from "effect/ui/kit"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "#ui/virtual-list"

export const meta = { title: "Rows of different heights", about: "Rows that wrap are measured as they're drawn: `itemSize` is only the first guess, so the scrollbar settles as you scroll." }

const lines = [
  "Bloods taken.",
  "Seen by the physiotherapist, who wants a second session tomorrow before deciding on discharge.",
  "Eating well.",
  "Family visited and asked about the plan for next week; a meeting is booked with the consultant on Monday morning."
]

const notes = Array.from({ length: 2_000 }, (_, index) => ({ id: `note-${index}`, time: `${String(8 + (index % 12)).padStart(2, "0")}:00`, text: lines[index % lines.length] ?? "" }))

export default <Msg>(h: Html.H<Msg>) =>
  VirtualList(h, {
    key: "virtual-list-rows-of-different-heights",
    props: { count: notes.length, itemSize: 44, initialCount: 8 },
    view: (virtualList) =>
      VirtualListViewport(h, virtualList, { label: "Care notes", class: "h-72 max-w-sm" }).children(
        VirtualListItems(h, virtualList).children(
          virtualList.items.map((index) => {
            const note = notes[index]
            return note === undefined ? "" : VirtualListItem(h, virtualList, { index, key: note.id, class: "items-start py-2.5" }).children(
              h.time.class("w-12 shrink-0 font-mono text-[11px] text-muted-foreground").children(note.time),
              h.span.class("flex-1").children(note.text)
            )
          })
        )
      )
  })
