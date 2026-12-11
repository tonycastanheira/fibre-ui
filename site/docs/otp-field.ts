import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A short verification code sent by text message, email or an authenticator app, usually four to eight digits.",
    "A code people type character by character while reading it from another screen, where one box per character helps them keep their place.",
    "A code a phone can fill in for people, which `autoComplete: \"one-time-code\"` asks for by default."
  ],
  whenNotToUse: [
    { text: "A password or a long recovery key.", instead: "password-input" },
    { text: "A code longer than about eight characters, or one people paste far more than type.", instead: "input" },
    { text: "A number people count up and down.", instead: "number-field" }
  ],
  usage: `
import { OTPField } from "effect/ui/kit"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"

// In the model: \`code: Schema.Redacted(Schema.String)\`.
// In the messages: \`CodeTyped: { value: Schema.Redacted(Schema.String) }\`, \`CodeCompleted: {}\`.
h.div.class("grid gap-1.5").children(
  h.label.attr("for", "code").children("Verification code"),
  OTPField(h, {
    props: { value: model.code, length: 6, id: "code" },
    onEmit: {
      Updated: ({ value }) => Msg.CodeTyped({ value }),
      Completed: () => Msg.CodeCompleted(),
      Rejected: () => undefined
    },
    view: (otpField) =>
      OTPFieldRoot(h, otpField).children(
        OTPFieldGroup(h).children(...[0, 1, 2].map((index) => OTPFieldInput(h, otpField, { index }))),
        OTPFieldSeparator(h),
        OTPFieldGroup(h).children(...[3, 4, 5].map((index) => OTPFieldInput(h, otpField, { index })))
      )
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves into the field and out of it. Only one slot is a Tab stop: the focused one, or else the first empty one." },
    { keys: ["ArrowLeft"], action: "Moves one slot back. `ArrowRight` moves one slot on, never past the first empty slot. In a right-to-left layout the two swap." },
    { keys: ["Home"], action: "Moves to the first slot. `ArrowUp`, and `Ctrl` or `Cmd` with `ArrowLeft`, do the same." },
    { keys: ["End"], action: "Moves to the first empty slot. `ArrowDown`, and `Ctrl` or `Cmd` with `ArrowRight`, do the same." },
    { keys: ["Backspace"], action: "Removes the slot's character and moves back, or from an empty slot removes the one before it. Later characters move back to close the gap." },
    { keys: ["Ctrl+Backspace"], action: "Clears the whole code. `Cmd+Backspace` does the same on a Mac." },
    { keys: ["Delete"], action: "Removes the slot's character and stays in the slot. Later characters move back to close the gap." }
  ],
  accessibility: [
    "The root is a `group`. Name it with a `<label for>` that points at the `id` prop, an `aria-label`, or a `Field` with `FieldLegend`.",
    "Each slot is then named by the group's name and its place, such as \"Verification code 2 of 6\". The \"2 of 6\" is in English: for another language, pass `labels.slot` to every slot, which names it on its own.",
    "The first slot has `autocomplete=\"one-time-code\"` and every slot asks for a numeric keyboard by default, so a phone can offer the code from a message.",
    "A pasted code fills the slots from the one it was pasted into, so people don't have to type it one by one.",
    "A visually hidden input holds the whole code under `name`, so a form submits it as one value and `required` blocks an empty code.",
    "Inside a `Field`, an invalid code gives each slot `aria-invalid=\"true\"` and a red border twice as thick. Show the reason with `FieldError` as well.",
    "The focused slot has the theme's 2px ring outline, a border in the ring colour and a brand-coloured caret. `OTPFieldSeparator` is decoration, hidden from screen readers."
  ],
  motion: "A slot's border colour changes over the theme's fast duration, 150ms by default, as it takes focus; the ring appears at once. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "Each slot is 36px wide and 40px tall, or 44px by 48px at `size: \"lg\"`, which work by touch. The row doesn't wrap. The text is 16px, or 18px at `lg`, so iOS doesn't zoom in. Six slots in two groups with a separator take about 260px, or about 310px at `lg`, which barely fits a 320px screen: keep the default size on phones. Eight slots need narrower slots on a phone, as the letters-and-digits example shows.",
  aiNotes: [
    "Pass `labels` (a `Partial<OTPFieldLabels>`) to each `OTPFieldInput` in another language: `slot` gets the place and count, written for `locale`, and becomes the slot's whole name, so put the field's name in it. Left out, the kit names slots in English.",
    "`value` and `length` are required. `value` is a `Redacted<string>`: store it as `Schema.Redacted(Schema.String)`, never as a plain string.",
    "Draw exactly `length` slots, each with its own `index` from 0. An index out of range, or drawn twice, fails the render.",
    "Handle every event in `onEmit`, returning `undefined` for one you don't need, such as `Rejected`.",
    "`validationType` is `\"numeric\"` by default. Use `\"alphanumeric\"` for a code with letters.",
    "Name the field. Without a name, the slots have none either.",
    "Style the slots by their own class. The root adds hidden elements after them, so `:last-child` doesn't match the last slot."
  ],
  related: ["input", "field", "password-input", "sign-in-form"]
} satisfies Doc
