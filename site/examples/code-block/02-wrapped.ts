import type { Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"

export const meta = { title: "Long lines, wrapped", about: "`wrap: true` wraps long lines instead of scrolling, for prose-like content such as a config value or a message." }

export default <Msg>(h: Html.H<Msg>) =>
  CodeBlock(h, {
    key: "code-block-wrapped",
    title: ".env.example",
    wrap: true,
    code: "WELCOME_MESSAGE=\"Welcome to the ward handbook. Start with the handover checklist, then read the escalation guide before your first night shift.\"\nREPORTS_URL=https://reports.example.com/wards/occupancy?range=last-30-days&group=shift"
  })
