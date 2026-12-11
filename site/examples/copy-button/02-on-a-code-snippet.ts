import type { Html } from "effect/ui/html"
import { CopyButton } from "#ui/copy-button"

export const meta = { title: "On a code snippet", about: "In the corner of a block of code, named for what it copies." }

const command = "bun add effect"

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex w-full max-w-sm items-center justify-between gap-2 rounded-lg border bg-muted/40 py-1.5 ps-3 pe-1.5").children(
    h.code.class("font-mono text-[13px]").children(command),
    CopyButton(h, { key: "copy-button-snippet", props: { text: command, label: "Copy the install command", title: "Copy" } })
  )
