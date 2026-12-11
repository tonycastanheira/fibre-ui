import type { Html } from "effect/ui/html"
import { DiffViewer } from "#ui/diff-viewer"

export const meta = { title: "Changes to prose", about: "Not only code: a policy's wording before and after, with `labels` in the words a screen reader should hear." }

export default <Msg>(h: Html.H<Msg>) =>
  DiffViewer(h, {
    title: "Handover policy",
    labels: { added: "New wording", removed: "Old wording", region: "Handover policy changes" },
    before: "Handover happens at the start of each shift.\nThe outgoing nurse leads it.\nNotes are kept on paper.",
    after: "Handover happens at the start of each shift.\nThe outgoing nurse leads it, at the bedside.\nNotes are kept in the record."
  })
