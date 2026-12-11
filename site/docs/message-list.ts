import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A chat's conversation, newest at the bottom, that grows as messages arrive and as a reply streams in.",
    "A long conversation that has to stay quick: only the messages near the visible ones are drawn."
  ],
  whenNotToUse: [
    { text: "A long list that isn't a conversation, such as search results.", instead: "virtual-list" },
    { text: "Output that keeps arriving, such as a build's log.", instead: "log-viewer" },
    { text: "What people have done to a record, newest first.", instead: "activity-feed" }
  ],
  usage: `
import { MessageList, messageListRef } from "#ui/message-list"

// In the model: \`atEnd: Schema.Boolean\` (true to start), \`jump: Schema.Number\` (0 to start).
// In the messages: \`Scrolled: { atEnd: Schema.Boolean }\`, \`Jumped: {}\`.
// In update:
//   Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd })
//   Jumped: ($) => $.set({ ...$.model, jump: $.model.jump + 1 })
//     .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
MessageList(h, {
  key: "chat",
  label: "Conversation",
  keys: messages.map((message) => message.id),
  item: (index) => h.p.children(messages[index]!.text),
  atEnd: model.atEnd,
  jump: model.jump,
  onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
  onJump: Msg.Jumped()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the conversation while it's longer than its box, then through the links and buttons in the messages, then to \"Jump to latest\" when it shows." },
    { keys: ["ArrowUp", "ArrowDown"], action: "With the conversation focused, the browser scrolls it. `PageUp`, `PageDown`, `Home` and `End` do too." },
    { keys: ["Enter"], action: "On \"Jump to latest\", scrolls to the newest message. `Space` does the same." }
  ],
  accessibility: [
    "The scrolling box has `role=\"log\"` and is named by `label`, so a screen reader can browse it as \"Conversation, log\". It sets `aria-live=\"off\"`, so nothing is read out as it arrives, and a streaming reply isn't read word by word. Announce finished replies with `chat-announcer`.",
    "Each message is a list item that says where it is in the whole conversation, such as \"3 of 40\", even though only the ones near view are drawn.",
    "The message holding focus stays drawn wherever the list scrolls, so Tab goes where it would if every message were there. If that message is removed, focus moves to the one now in its place, or the one before if it was last.",
    "\"Jump to latest\" is a native button with words; its arrow is hidden from screen readers. It goes away once the list reaches the bottom, so the app must move focus to `messageListRef(key)` on `onJump`, or focus is lost.",
    "When focused, the conversation shows the theme's full-strength 2px focus outline, inset so the box's edge doesn't clip it.",
    "It opens at the newest message, as a chat does, however long the conversation is.",
    "Messages that aren't drawn can't be found with the browser's find in page."
  ],
  motion: "While the reader is at the bottom, the list glides down as messages arrive and as a reply grows, and \"Jump to latest\" glides there too. With `prefers-reduced-motion: reduce`, both jump instead. The jump button's colours change over 150ms on hover, instantly with reduced motion.",
  responsive: "It fills its container, so give it a height, such as `flex-1 min-h-0` in a column that fills the screen. Scrolling it doesn't scroll the page behind it. A touch or a wheel stops it following, so people can read back while a reply streams. Within 48px of the bottom counts as at the bottom. \"Jump to latest\" is 28px tall and centred at the foot.",
  aiNotes: [
    "Translate the jump button with `jumpLabel`; `label` is yours already. There is no `labels` option.",
    "`key`, `label`, `keys`, `item`, `atEnd`, `jump`, `onScrolled` and `onJump` are required.",
    "Start `atEnd` at `true` and `jump` at `0`, and keep both in the model. Each new `jump` value scrolls to the bottom once; it's not a position.",
    "`keys` are the messages' ids, oldest first, and must be unique and stable. Don't use indexes.",
    "`item` gets an index into `keys`, and is only called for messages near the visible ones. Don't rely on it running for every message.",
    "Focus `messageListRef(key)` when `onJump` arrives.",
    "Don't add `aria-live` to it. Use one `chat-announcer` with `Run.announcement`.",
    "Set `estimate` near a typical message's height if yours are much shorter or taller than 96px, so the scrollbar is right before messages are measured."
  ],
  related: ["chat-message", "chat-composer", "chat-announcer", "message-actions", "virtual-list"]
} satisfies Doc
