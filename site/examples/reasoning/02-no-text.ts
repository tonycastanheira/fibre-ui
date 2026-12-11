import type { Html } from "effect/ui/html"
import { Reasoning } from "#ui/reasoning"

export const meta = { title: "When the provider sends no text", about: "With an empty `text` there is nothing to open: it shows the line alone." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-2").children(
    Reasoning(h, { reasoning: { _tag: "Reasoning", id: "example-hidden-working", streaming: true, text: "" } }),
    Reasoning(h, { reasoning: { _tag: "Reasoning", id: "example-hidden-done", streaming: false, text: "" } })
  )
