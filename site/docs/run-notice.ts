import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "In a conversation, after a run that failed, with its error and a button to try again.",
    "Marking where a run was stopped by the person.",
    "A short note from the app in the conversation that isn't a message from anyone."
  ],
  whenNotToUse: [
    { text: "A message about the whole page, outside the conversation.", instead: "alert" },
    { text: "A brief confirmation that goes away by itself.", instead: "toast" },
    { text: "A run that paused for a decision.", instead: "approval-request" },
    { text: "What the agent is doing now.", instead: "agent-status" }
  ],
  usage: `
import { RunNotice, noticeOf } from "#ui/run-notice"

// In the model: \`run: Run.Run\`. In the messages: \`Retried: {}\`.
// \`noticeOf\` gives a notice for a failed or cancelled run, and \`undefined\` otherwise.
const notice = noticeOf(model.run)

notice === undefined ? "" : RunNotice(h, { notice, onRetry: Msg.Retried() })`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to \"Try again\", when there is one." },
    { keys: ["Enter"], action: "On \"Try again\", presses it. `Space` does the same." }
  ],
  accessibility: [
    "It's plain text in the conversation: the title, then the description. A screen reader reads it in order with the messages around it.",
    "It isn't a live region. `chat-announcer` already says when a run fails or stops, and saying it twice would be noise. If you don't use `chat-announcer`, announce failures some other way.",
    "The icon is hidden from screen readers. An error is also shown with a red-tinted border and background and a warning triangle, but the title's words carry the meaning, so write them plainly.",
    "\"Try again\" is a native button. It doesn't move focus; when the run restarts and the notice goes away, focus goes with it, so move it to the composer or the new reply yourself.",
    "Write `description` for people, not as a raw error. `noticeOf` uses the run's error message, so make sure your agent's errors read well."
  ],
  motion: "Nothing moves in the notice. \"Try again\" changes background colour over 150ms on hover, and the stylesheet's reduced-motion rule makes that instant.",
  responsive: "It fills the width it's given; the text wraps and the button stays on the right. The button is 28px tall, so on touch screens leave space round it.",
  aiNotes: [
    "`notice` is required: `{ kind, title, description? }`, where `kind` is `error`, `stopped` or `info`. Use `noticeOf(run)` for the first two.",
    "`onRetry` shows the button only when `kind` is `error`.",
    "Translate the default titles with `noticeOf(run, { failed, stopped })`, and the button with `retryLabel`.",
    "Don't add `role=\"alert\"` to it: `chat-announcer` announces the run's end."
  ],
  related: ["chat-announcer", "approval-request", "agent-status", "alert", "message-list"]
} satisfies Doc
