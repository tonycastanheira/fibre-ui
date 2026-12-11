import type { Html } from "effect/ui/html"
import { diffLines } from "#ui/diff-viewer"

export const meta = { title: "Just the counts", about: "`diffLines` works out the changes on its own, for a summary where the full diff would be too much." }

const before = "Ward A\nWard B\nWard C\nWard D"
const after = "Ward A\nWard B (closed)\nWard C\nWard D\nWard E"

export default <Msg>(h: Html.H<Msg>) => {
  const lines = diffLines({ before, after })
  const added = lines.filter((line) => line.kind === "added").length
  const removed = lines.filter((line) => line.kind === "removed").length
  return h.p.class("m-0 text-[13px]").children(
    "Ward list: ",
    h.strong.class("text-success").children(`${added} added`),
    ", ",
    h.strong.class("text-destructive").children(`${removed} removed`)
  )
}
