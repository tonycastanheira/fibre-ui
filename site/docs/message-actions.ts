import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Under a finished assistant reply: copy it, ask again, and say whether it helped.",
    "Collecting a thumbs up or down on a reply, where pressing the same thumb again takes the rating back."
  ],
  whenNotToUse: [
    { text: "Copying a single block of code or a command.", instead: "copy-button" },
    { text: "A reply that is still streaming: show it only once the reply is done." },
    { text: "A longer set of actions on a record.", instead: "toolbar" }
  ],
  usage: `
import { MessageActions } from "#ui/message-actions"

// In the model, per reply: \`feedback: Schema.optionalKey(Schema.Literals(["good", "bad"]))\`.
// In the messages: \`Regenerated: { id: Schema.String }\`,
// \`Rated: { id: Schema.String, feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])) }\`.
MessageActions(h, {
  key: \`actions-\${reply.id}\`,
  text: reply.text,
  onRegenerate: Msg.Regenerated({ id: reply.id }),
  ...(reply.feedback === undefined ? {} : { feedback: reply.feedback }),
  onFeedback: (feedback) => Msg.Rated(feedback === undefined ? { id: reply.id } : { id: reply.id, feedback })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through Copy, Ask again, Good reply and Bad reply, in that order. Each is its own Tab stop." },
    { keys: ["Enter"], action: "Presses the focused button. `Space` does the same." }
  ],
  accessibility: [
    "It's a `group` named \"Reply actions\", so a screen reader says the group's name as focus enters it.",
    "Each button is an icon with a name: \"Copy reply\", \"Ask again\", \"Good reply\" and \"Bad reply\". Each also shows its name as the browser's tooltip on hover.",
    "The thumbs are toggle buttons with `aria-pressed`, so a screen reader says \"Good reply, toggle button, pressed\". The pressed thumb is also filled in and drawn in the full text colour, not marked by colour alone.",
    "When copied, the copy button says \"Copied\" through a status message and shows a tick for two seconds.",
    "Translate every name through `labels`. Keep them specific to what they act on, such as \"Copy reply\", not \"Copy\".",
    "Ask again doesn't move focus. If it replaces the reply, the button goes with it: move focus to the new reply or the composer yourself."
  ],
  motion: "The buttons' background and text colour change over 150ms on hover. With `prefers-reduced-motion: reduce`, the stylesheet's reduced-motion rule makes the change instant.",
  responsive: "The buttons sit in a row with 2px between them, 28px square each. On touch screens that is below a comfortable size; give the row space round it.",
  aiNotes: [
    "Pass `labels` (a `Partial<MessageActionsLabels>`) to translate the group's and buttons' names, and the copy button's `copied` and `copyFailed` words. Each falls back to `messageActionsLabels`.",
    "`key` and `text` are required. `key` must be unique on the page, such as from the reply's id: the copy button is mounted with it.",
    "Leave out `onRegenerate` to hide Ask again, and `onFeedback` to hide both thumbs.",
    "`onFeedback` gets `undefined` when the pressed thumb is pressed again. Clear the rating in the model then; don't ignore it.",
    "With `exactOptionalPropertyTypes`, don't pass `feedback: undefined`; leave it out.",
    "Show it under a reply only when the reply has finished."
  ],
  related: ["chat-message", "copy-button", "message-list", "toolbar"]
} satisfies Doc
