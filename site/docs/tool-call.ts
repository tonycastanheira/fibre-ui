import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Each tool an agent calls during a run, showing its name and where it stands: preparing, running, done, failed or denied.",
    "Letting people check what an agent sent to a tool and what came back, without showing it by default.",
    "A tool call drawn straight from a `Run.ToolCall`, as its arguments stream in."
  ],
  whenNotToUse: [
    { text: "Asking the person to approve a tool call before it runs.", instead: "approval-request" },
    { text: "The agent's messages.", instead: "chat-message" },
    { text: "The run's overall state.", instead: "agent-status" },
    { text: "A full log of every event in a run.", instead: "activity-log" }
  ],
  usage: `
import type { Run } from "fibre-ui"
import { ToolCall } from "#ui/tool-call"

// \`call\` is a \`Run.ToolCall\` from the run's items:
// \`{ id, name, args, state: "calling" | "running" | "waiting" | "done" | "failed" | "denied", result? }\`.
ToolCall(h, { call, title: "Search the docs" })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the call's summary row. When it is open, the next Tabs go to the arguments, then the result, which scroll." },
    { keys: ["Enter"], action: "On the summary row, opens or closes the call." },
    { keys: ["Space"], action: "On the summary row, opens or closes the call, as Enter does." },
    { keys: ["ArrowDown", "ArrowUp"], action: "On the arguments or the result, scrolls them when they are taller than their box, as the browser does." }
  ],
  accessibility: [
    "It is a native `<details>`, so a screen reader reads the summary row, the tool's name and its state such as \"Running\", and says whether it is expanded or collapsed. The keys come from the browser.",
    "The state is a word as well as a colour and an icon: a turning arc, a pause, a tick or a cross. The icon is hidden from screen readers.",
    "The state is not a live region, so changes aren't announced. Announce what matters, such as a failure, with `chat-announcer`, or show the run's state with `agent-status` and `live: true`.",
    "The arguments and the result each sit in a named group with `tabindex=\"0\"`, so a keyboard can reach and scroll them. Each is named by its heading and the call, such as \"Arguments, search_docs\" (from `argumentsLabel` or `resultLabel`, and `title` when given), so a screen reader says what it holds as focus lands on it, and two open calls are told apart. They are groups, not landmarks, since a run can call one tool many times.",
    "Arguments and results are shown as indented JSON. Long values wrap rather than scroll sideways.",
    "Pass `title` with a name people can read, such as \"Search the docs\" for `search_docs`. A `title` is set in the body font; the agent's own name is set in monospace, and a long one breaks rather than widening the row."
  ],
  motion: "The chevron at the end of the row turns over 150ms as the call opens and closes; with `prefers-reduced-motion: reduce` it turns at once. While the call is preparing or running, the state's arc spins, and stays still with reduced motion.",
  responsive: "It fills the width it's given. The arguments and the result wrap long lines and scroll inside a box at most 240px tall. The summary row is the whole width, so it is easy to tap; on a touch screen there is no hover tint.",
  aiNotes: [
    "`call` is required: pass the `Run.ToolCall` as the run gives it. Don't parse or change `args` first; it may be half-written while `state` is `calling`, and is shown as it came until it parses.",
    "`calling` and `running` both show a spinning arc; `waiting` reads \"Needs your approval\". Show the approval itself with `approval-request`.",
    "Pass `label` when a run ended with the call still `running`, to say what it is waiting for.",
    "Use `labels` to translate the states; it replaces `toolCallLabels` key by key.",
    "Translate the headings with `argumentsLabel` and `resultLabel`; the call's `title` and the state's words are the only other text it shows.",
    "Don't open every call by default with `open`; results can be long."
  ],
  related: ["approval-request", "agent-status", "chat-message", "activity-log", "json-viewer", "reasoning"]
} satisfies Doc
