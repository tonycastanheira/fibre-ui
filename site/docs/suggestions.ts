import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Prompts to start a conversation from, on an empty chat.",
    "Follow-up questions after an agent's reply, that people can pick with one press."
  ],
  whenNotToUse: [
    { text: "Choosing one option that stays picked, such as a filter.", instead: "toggle-group" },
    { text: "Actions on a message, such as copy or retry.", instead: "message-actions" },
    { text: "A list of commands to search through.", instead: "command-palette" }
  ],
  usage: `
import { Suggestions } from "#ui/suggestions"

// In the messages: \`Picked: { value: Schema.String }\`, which sends the prompt
// or puts it in the composer.
Suggestions(h, {
  label: "Suggested prompts",
  items: [
    { value: "Summarise the docs" },
    { value: "What changed this week?", label: "This week's changes" }
  ],
  onPick: (value) => Msg.Picked({ value }),
  disabled: model.working
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the chips in order." },
    { keys: ["Enter"], action: "Picks the focused chip. `Space` does the same." }
  ],
  accessibility: [
    "It is a list named by `label`, so a screen reader says \"Suggested prompts, list, 3 items\". Each chip is a `button` read by its text.",
    "With `disabled`, each chip has `aria-disabled=\"true\"` and dims, but stays focusable, so people can still read them; presses do nothing.",
    "Each chip has its own focus ring.",
    "If picking a chip removes the suggestions, such as when the conversation starts, focus falls to the page. Move it to the composer with `chatComposerRef()`.",
    "When `label` is given, the chip shows it and a screen reader reads it, but `onPick` gets `value`. Make the label honest about what will be sent."
  ],
  motion: "A chip's background changes colour over 150ms on hover. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "Chips wrap onto new lines, and long ones wrap their text. Each is about 32px tall, which is a comfortable touch target; keep their text short.",
  aiNotes: [
    "`label`, `items` and `onPick` are required. `label` is for screen readers, not a heading.",
    "Each item needs a `value`; `label` is optional and shown instead.",
    "Use `disabled` while the agent works, rather than removing the list, so the layout doesn't jump.",
    "Keep it to three or four suggestions. More is a menu.",
    "Don't use it for actions that change data without a confirmation: one press acts at once."
  ],
  related: ["chat-composer", "message-actions", "toggle-group", "button"]
} satisfies Doc
