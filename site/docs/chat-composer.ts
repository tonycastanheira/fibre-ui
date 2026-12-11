import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The place at the bottom of a chat where people write to an agent and send it.",
    "A prompt field that should stop the agent while it works, from the same spot as Send.",
    "A message field that takes attached or pasted files."
  ],
  whenNotToUse: [
    { text: "A plain multi-line field in a form, sent with the form.", instead: "textarea" },
    { text: "Searching or filtering a list as people type.", instead: "search-input" },
    { text: "Choosing files with no message to go with them.", instead: "file-drop" }
  ],
  usage: `
import { ChatComposer } from "#ui/chat-composer"
import { Attachments } from "#ui/attachments"

// In the model: \`draft: Schema.String\`, \`working: Schema.Boolean\`,
// \`attachments: Schema.Array(Attachment)\`.
// In the messages: \`Typed: { value: Schema.String }\`, \`Sent: {}\`, \`Stopped: {}\`,
// \`Attached: { files: Schema.Array(Schema.instanceOf(File)) }\`, \`Removed: { id: Schema.String }\`.
ChatComposer(h, {
  value: model.draft,
  onInput: (value) => Msg.Typed({ value }),
  onSend: Msg.Sent(),
  working: model.working,
  onStop: Msg.Stopped(),
  onFiles: (files) => Msg.Attached({ files }),
  attachments: Attachments(h, { items: model.attachments, onRemove: (id) => Msg.Removed({ id }) })
})`,
  keyboard: [
    { keys: ["Enter"], action: "Sends the draft, if it has text other than spaces and the agent isn't working. While the agent works it does nothing, so the draft waits as it is, with no extra line. In an empty draft it starts a new line, as in any text field." },
    { keys: ["Shift+Enter"], action: "Starts a new line." },
    { keys: ["Tab"], action: "Moves from the field to the attach button, if there is one, then to the send or stop button." },
    { keys: ["Space"], action: "On the attach button, opens the browser's file chooser. On the send or stop button, presses it." }
  ],
  accessibility: [
    "The field is a `textarea` named \"Message\" (or `label`). The placeholder is not its name.",
    "While the field has focus, the whole composer shows the theme's full-strength 2px focus outline, 2px outside its border. The field draws none of its own, so there is one clear outline round the box you type in. The buttons show their own outline when they have focus.",
    "Enter that ends an input method's composition, such as when typing Japanese, only confirms the text; it doesn't send.",
    "While it can't send, the send button has `aria-disabled=\"true\"` and stays focusable, so a screen reader says it's unavailable rather than skipping it.",
    "While `working` with `onStop`, the send button is replaced by a Stop button. The field still takes typing, so the next message can be ready.",
    "The attach button is a visually hidden file input named \"Attach files\" (or `attachLabel`), inside a label that shows the theme's 2px focus outline while the input has keyboard focus. Pasting files into the field attaches them too.",
    "Sending and replies aren't announced by the composer. Put a `chat-announcer` on the page for that.",
    "When something the person was using goes away, such as an approval once answered, move focus back to the field with `chatComposerRef(key)`."
  ],
  motion: "The field grows with its text, with no animation. The buttons change colour over 150ms and move down 1px while pressed. Fibre UI's stylesheet cuts every transition to almost nothing with `prefers-reduced-motion: reduce`.",
  responsive: "It fills its container's width. The field grows to 192px tall, then scrolls. The buttons are 28px tall; on a phone, keep the composer at the bottom of the screen, above the keyboard.",
  aiNotes: [
    "Translate its text with its own options: `label`, `placeholder`, `sendLabel`, `stopLabel` and `attachLabel`. It has no other fixed words.",
    "`value`, `onInput` and `onSend` are required. Keep the draft in the model and clear it when `onSend` arrives.",
    "`onSend` is a message, not a function. It is only sent when there is text to send.",
    "Without `onStop`, no stop button shows while `working`, and sending waits until it ends.",
    "Never keep `File` objects in the model: send them to an upload Command, and keep `attachmentOf(file, id)` instead.",
    "Pass a `key` when a page has more than one composer, and use the same key with `chatComposerRef`."
  ],
  related: ["attachments", "suggestions", "message-list", "chat-announcer", "textarea"]
} satisfies Doc
