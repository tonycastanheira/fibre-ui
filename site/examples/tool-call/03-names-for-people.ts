import type { Html } from "effect/ui/html"
import { ToolCall } from "#ui/tool-call"

export const meta = { title: "Names for people", about: "`title` replaces the tool's code name, and `label` the state's words for this call, such as what a client tool waits for." }

export default <Msg>(h: Html.H<Msg>) =>
  ToolCall(h, {
    title: "Open the invoice in your browser",
    label: "Waiting for the browser",
    call: { _tag: "ToolCall", id: "example-named", name: "open_url", args: '{"url":"/invoices/INV-2041"}', state: "running" },
    class: "w-full max-w-lg"
  })
