import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Any password field: signing in, signing up, or changing a password.",
    "A secret people type and may want to check, such as a passphrase, with a button to show it."
  ],
  whenNotToUse: [
    { text: "A one-time code sent by text or email.", instead: "otp-field" },
    { text: "Text that isn't secret.", instead: "input" },
    { text: "A whole sign-in form, with email, password and submit.", instead: "sign-in-form" }
  ],
  usage: `
import { PasswordInput } from "#ui/password-input"

// In the model: \`password: Schema.String\`, \`passwordVisible: Schema.Boolean\`.
// In the messages: \`PasswordTyped: { value: Schema.String }\`, \`PasswordToggled: {}\`.
h.label.attr("for", "password").children("Password"),
PasswordInput(h, {
  id: "password",
  value: model.password,
  visible: model.passwordVisible,
  onUpdate: (value) => Msg.PasswordTyped({ value }),
  onToggle: () => Msg.PasswordToggled()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the field, then to the show button." },
    { keys: ["Enter"], action: "On the show button, shows or hides the password. `Space` does the same." }
  ],
  accessibility: [
    "The field has no name of its own: point a `label` at it with `id`. With `id` set, the show button also points at the field with `aria-controls`.",
    "The show button is named \"Show password\" and is a toggle (`aria-pressed`), so a screen reader says \"Show password, toggle button, not pressed\", then \"pressed\" while the password shows. Its name doesn't change.",
    "The icon changes from an eye to a struck-out eye, so the state shows by shape, not colour.",
    "`invalid` sets `aria-invalid` and a red border. Say why in text, and pass that text's id as `describedBy`.",
    "Spellcheck and automatic capitals are off, so the password isn't sent to a spell checker and a phone doesn't capitalise its first letter.",
    "`autocomplete` is `current-password` by default, so password managers can fill it. Use `new-password` for sign-up and change forms.",
    "While the password shows, a screen reader can read it back. That's what people asked for by pressing the button."
  ],
  motion: "The field's border and focus ring change over 150ms, and the show button's background on hover. With `prefers-reduced-motion: reduce`, both are instant.",
  responsive: "It fills the width of its container and is 34px tall. The show button is 24px square, the smallest target WCAG 2.5.8 allows, inside the field's end edge: small for a finger, so don't crowd anything else against the field.",
  aiNotes: [
    "Pass `labels: { show }` (a `Partial<PasswordInputLabels>`) to translate the show button's name, \"Show password\". `hide` is ignored.",
    "`value`, `onUpdate`, `visible` and `onToggle` are required. `onToggle` is a function that returns a message, not a message.",
    "Always pass `id` and a `label` that points at it.",
    "Keep `visible` in the model and set it back to `false` after a submit.",
    "Use `autocomplete: \"new-password\"` on sign-up and password change.",
    "`labels.show` names the button. Don't pass `labels.hide`: it is deprecated and ignored, because a toggle button keeps one name and `aria-pressed` says whether the password shows.",
    "Don't log or store `value` beyond what the form needs."
  ],
  related: ["input", "field", "sign-in-form", "otp-field", "form"]
} satisfies Doc
