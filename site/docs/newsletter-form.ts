import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Collecting an email address for a newsletter or a waitlist, with one field and one button.",
    "A sign-up on a landing page that says in place whether it worked."
  ],
  whenNotToUse: [
    { text: "A form with more than an email address.", instead: "form" },
    { text: "Signing in to an account.", instead: "sign-in-form" },
    { text: "A closing section with links rather than a field.", instead: "cta-band" }
  ],
  usage: `
import { NewsletterForm, type NewsletterState } from "#ui/newsletter-form"

// In the model: \`email: Schema.String\`, and \`state\`, a \`NewsletterState\`:
// \`{ _tag: "Idle" }\`, \`{ _tag: "Sending" }\`, \`{ _tag: "Subscribed" }\`
// or \`{ _tag: "Failed", message: "Enter an email address, like name@example.com" }\`.
// In the messages: \`EmailTyped: { value: Schema.String }\`, \`Subscribe: {}\`.
NewsletterForm(h, {
  id: "newsletter",
  label: "Get the monthly release notes",
  value: model.email,
  state: model.state,
  onUpdate: (value) => Msg.EmailTyped({ value }),
  onSubmit: () => Msg.Subscribe(),
  note: "One email a month. Unsubscribe from any of them."
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves from the email field to the button." },
    { keys: ["Enter"], action: "In the field or on the button, submits. Nothing happens while it's sending." }
  ],
  accessibility: [
    "The field has a real `<label>`. With `hideLabel`, the label is hidden from sight but still read; the placeholder never stands in for it.",
    "The field is `type=\"email\"` with `autocomplete=\"email\"`, so browsers and password managers can fill it, and phones show an email keyboard.",
    "`note` and the result are tied to the field with `aria-describedby`, so a screen reader reads them with it.",
    "\"Subscribed\" is said politely through a `status` region. A failure is shown in red with its message in words, the field gets `aria-invalid=\"true\"`, and the message is said at once through an `alert` region.",
    "Both regions are always on the page, empty until there's something to say, so a screen reader is already listening when the text arrives. Only their text changes, never their role.",
    "While sending, the form has `aria-busy=\"true\"`, and the button says \"Sending…\" (or `sendingLabel`) and has `aria-disabled=\"true\"`, staying focusable.",
    "The browser's own validation is off (`novalidate`), so the app checks the address and says what's wrong in `Failed`'s `message`.",
    "Write a failure message that says how to fix it, such as \"Enter an email address, like name@example.com\"."
  ],
  motion: "The field's border and the button's colour change over 150ms, and the button moves down 1px while pressed. Fibre UI's stylesheet cuts every transition to almost nothing with `prefers-reduced-motion: reduce`.",
  responsive: "On a narrow screen the button sits under the field, both full width. From 640px up, they sit side by side, the field taking the space. The field is 34px tall.",
  aiNotes: [
    "Translate its own words with `submitLabel`, `sendingLabel`, `subscribedLabel` and `placeholder`; `label`, `note` and the failure message are yours already. There is no `labels` option.",
    "`id`, `label`, `value`, `state`, `onUpdate` and `onSubmit` are required. `id` must be unique on the page: the field, note, status and error take their ids from it.",
    "Keep `state` in the model. Set it to `Sending` when `onSubmit` arrives, then to `Subscribed` or `Failed` when the request ends.",
    "`onSubmit` doesn't check the address. Do it in the update, and fail with a message that says what to fix.",
    "Don't use `hideLabel` unless a visible heading right above says the same thing.",
    "`submitLabel`, `sendingLabel` and `subscribedLabel` change the words it shows, such as to translate them. A failure's words are the `message` you pass in `Failed`."
  ],
  related: ["form", "input", "field", "sign-in-form", "cta-band"]
} satisfies Doc
