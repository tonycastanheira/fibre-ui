import type { Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"

export const meta = { title: "A terminal command", about: "A one-line command with a `title` that says where to run it; the copy button copies exactly the command." }

export default <Msg>(h: Html.H<Msg>) =>
  CodeBlock(h, { key: "code-block-terminal", title: "Terminal", language: "sh", code: "bunx shadcn@latest add ./r/button.json" })
