import type { Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"

export const meta = { title: "Without a title", about: "With no `title` or `language` the header holds only the copy button, and `label` names the code for a screen reader." }

export default <Msg>(h: Html.H<Msg>) =>
  CodeBlock(h, {
    key: "code-block-untitled",
    label: "Example request",
    copyLabel: "Copy the request",
    code: "GET /api/wards/b/shifts?from=2026-12-01\nAccept: application/json"
  })
