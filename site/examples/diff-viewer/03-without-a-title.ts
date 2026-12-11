import type { Html } from "effect/ui/html"
import { DiffViewer } from "#ui/diff-viewer"

export const meta = { title: "Without a title", about: "Leave out `title` and the counts stand alone; the scrolling box is then named \"Changes\"." }

export default <Msg>(h: Html.H<Msg>) =>
  DiffViewer(h, {
    before: "Weeks run Monday to Sunday.\nSwaps need a manager's approval.",
    after: "Weeks run Monday to Sunday.\nSwaps need a manager's approval.\nSwaps close 48 hours before the shift."
  })
