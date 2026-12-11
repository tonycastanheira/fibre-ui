import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Text that may run to more than one line, such as a bio, a comment or a description.",
    "A message or a note in a form, where people should see several lines of what they wrote.",
    "Free text with a length limit, shown with a count beside it."
  ],
  whenNotToUse: [
    { text: "A short answer on one line, such as a name or an email.", instead: "input" },
    { text: "A message to an assistant, with send and attachments.", instead: "chat-composer" },
    { text: "Editing a short piece of text in place, on the page where it is shown.", instead: "inline-edit" },
    { text: "Rich text with formatting. A textarea holds plain text only." }
  ],
  usage: `
import { Textarea } from "#ui/textarea"

// In the model: \`bio: Schema.String\`.
// In the messages: \`TypedBio: { value: Schema.String }\`.
h.div.children(
  h.label.attr("for", "bio").children("Bio"),
  Textarea(h, { autoResize: true, class: "max-h-60" })
    .attrs({ id: "bio", name: "bio", maxlength: "160", "aria-describedby": "bio-count" })
    .value(model.bio)
    .on("input", ({ value }) => Msg.TypedBio({ value })),
  h.p.attr("id", "bio-count").children(\`\${model.bio.length} of 160 characters\`)
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus into the textarea and, on the next press, out of it. `Tab` doesn't type a tab character." },
    { keys: ["Enter"], action: "Starts a new line. It never submits the form." }
  ],
  accessibility: [
    "It is a native `<textarea>`, so a screen reader says its label, \"edit text, multi-line\", and what is in it.",
    "It has no label of its own. Point a `<label for>` at its `id`, as in the example, or wrap it with a `Field`'s `field.control(Textarea(h))`. A placeholder is not a label.",
    "Link a hint or a count with `aria-describedby`, so it is read after the label.",
    "For an error, set `aria-invalid=\"true\"` (a `Field` does it), which turns the border red, and show the message in text so the state doesn't rely on colour.",
    "Focus darkens the border and adds a soft ring around it. Disabled dims it to 50% and shows a not-allowed cursor; read-only greys its background."
  ],
  motion: "The border and the focus ring change over 150ms. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut the change to near zero.",
  responsive: "It fills the width of its container. Its minimum height is 72px by default, 56px at `size: \"sm\"` and 104px at `\"lg\"`, and people can drag its corner to make it taller. With `autoResize`, it grows with its text instead, in browsers that support `field-sizing`; elsewhere it stays at its minimum height and scrolls. On a phone it opens the text keyboard, whose return key adds a line.",
  aiNotes: [
    "Chain the value and the handler yourself: `.value(model.text)` and `.on(\"input\", ({ value }) => …)`. It takes no `props` or `onUpdate`.",
    "Always give it a label, with `<label for>` and an `id`, or with a `Field`.",
    "With `autoResize`, add a `max-h-*` class so a long text scrolls instead of growing past the screen.",
    "Set `maxlength` as an attribute to limit the length, and show the count in text linked with `aria-describedby`.",
    "Don't use it for a single-line answer: Enter adds a line rather than submitting."
  ],
  related: ["input", "field", "chat-composer", "inline-edit"],
  options: {
    Textarea: {
      size: "Its text size, padding and minimum height: `sm` (56px), `default` (72px) or `lg` (104px). `default` when left out."
    }
  }
} satisfies Doc
