import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Each message of a conversation with an agent, drawn from a `Run.Message` as it streams in.",
    "An agent's reply rendered as Markdown, with a copy button or `message-actions` under it once it has finished."
  ],
  whenNotToUse: [
    { text: "The scrolling list that holds the messages and follows new ones.", instead: "message-list" },
    { text: "A tool the agent called, with its arguments and result.", instead: "tool-call" },
    { text: "What the model thought before answering.", instead: "reasoning" },
    { text: "Comments or messages between people, with names and times.", instead: "activity-feed" }
  ],
  usage: `
import type { Run } from "fibre-ui"
import { ChatMessage } from "#ui/chat-message"
import { Markdown } from "#ui/markdown"

// \`message\` is a \`Run.Message\` from the run's items:
// \`{ id, role: "user" | "assistant" | …, text, streaming }\`.
ChatMessage(h, {
  key: message.id,
  message,
  ...(message.role === "assistant"
    ? { content: Markdown(h, { key: \`\${message.id}-md\`, source: message.text }) }
    : {})
})`,
  keyboard: [],
  accessibility: [
    "It takes no keys of its own. The copy button, or what you pass as `actions`, is an ordinary button that Tab reaches.",
    "Each message starts with hidden words saying who spoke, \"You said:\" or \"Assistant said:\", so a screen reader doesn't depend on which side it sits. Pass `speakerLabel` for a name or another language.",
    "Every role other than `user`, including `system` and `developer`, gets \"Assistant said\" unless you pass `speakerLabel`.",
    "While a reply streams, the message has `aria-busy=\"true\"`. It is not a live region: announce replies with `chat-announcer`, set from `Run.announcement`, which says a reply once it has finished streaming.",
    "The copy button appears only once a reply has finished and has text. It is named \"Copy reply\" by default; pass `copyLabel` to change it.",
    "The copy button sits at 70% opacity until the message is hovered or the button is focused. People's own messages are told apart by their position and their tinted bubble, and by the hidden words."
  ],
  motion: "While a reply streams, a caret at its end pulses; with `prefers-reduced-motion: reduce` it stays still. The copy button fades from 70% to full opacity over 150ms on hover or focus, and changes at once with reduced motion.",
  responsive: "People's messages sit at the end of the line, on the right in left-to-right text and on the left in right-to-left, and take at most 80% of the column; the agent's take its whole width. Long words and links break rather than widening the column. On a touch screen there is no hover, so the copy button stays at 70% opacity until tapped. It is 28px square.",
  aiNotes: [
    "Translate what it says with `labels` (`chatMessageLabels` holds the English): who said it, the copy button's name, and what is said after a copy. `speakerLabel` and `copyLabel` still win over them.",
    "`key` and `message` are required. `key` must be unique on the page, such as the message's `id`: the copy button is mounted with it.",
    "Without `content` it shows `message.text` as plain text, keeping line breaks. Pass `Markdown` as `content` for an agent's replies, with its own unique `key`.",
    "`actions` replaces the copy button; it is shown only under a finished reply, never under the person's own messages.",
    "Don't render the conversation's live region here. Put one `chat-announcer` beside the message list.",
    "Don't set `streaming` yourself; it comes from the run as it folds in events."
  ],
  related: ["message-list", "message-actions", "chat-composer", "chat-announcer", "markdown", "tool-call"]
} satisfies Doc
