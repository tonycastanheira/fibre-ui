import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A set of fields that are filled in and then submitted together, such as a sign-up or a settings page with a Save button.",
    "Any form validated in `update`, where a failed submit should take people straight to the first error.",
    "A short form whose result is reported beside the submit button, such as \"Saved\"."
  ],
  whenNotToUse: [
    { text: "A single control that takes effect at once, such as a switch or a filter. Leave out the form and its button." },
    { text: "A ready-made email sign-up.", instead: "newsletter-form" },
    { text: "A ready-made sign-in.", instead: "sign-in-form" },
    { text: "Grouping related fields under one legend inside a form.", instead: "fieldset" }
  ],
  usage: `
import { Field, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"

// In the model: \`email: Schema.String\`, \`tried: Schema.Boolean\`, \`sent: Schema.Boolean\`.
// In the messages: \`TypedEmail: { value: Schema.String }\`, \`Submitted: {}\`.
// \`update\` sets \`tried\`, and \`sent\` when the email is valid.
Form(h, {
  onEmit: () => Msg.Submitted(),
  view: (form) =>
    FormRoot(h, form).children(
      Field(h, {
        props: { invalid: model.tried && !validEmail(model.email) },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Work email"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.email },
              onUpdate: ({ value }) => Msg.TypedEmail({ value })
            }).attrs({ name: "email", type: "email", autocomplete: "email" }),
            FieldError(h, field)?.children("Enter an email like name@example.com.")
          )
      }),
      FormActions(h).children(
        Button(h, { props: { type: "submit" } }).children("Subscribe"),
        FormStatus(h).children(model.sent ? "Subscribed." : "")
      )
    )
})`,
  keyboard: [
    { keys: ["Enter"], action: "In a text input, submits the form, as in any `<form>`. The form adds no key handling of its own." },
    { keys: ["Tab"], action: "Moves between the fields and the submit button in document order." }
  ],
  accessibility: [
    "It is a native `<form>` with `novalidate`, so the browser's own error bubbles don't appear and the app's messages are the only ones.",
    "After a submit, once the view has updated, it moves focus to the first control with `aria-invalid=\"true\"` and selects an input's text. A screen reader then reads that field's label and its error, if the error is linked to it, as a `Field` does.",
    "With no invalid control, focus stays where it was. Errors that arrive later, such as from a server, aren't focused unless the app runs `FormFocusInvalid` itself.",
    "`FormStatus` has `role=\"status\"`, a polite live region, so \"Saved\" is read out without moving focus. Render it before the result arrives, even when empty, as in the example, or some screen readers miss the first message.",
    "Each control still needs its own label, from a `Field` or a `<label>`. The form doesn't name its controls."
  ],
  motion: "Nothing moves.",
  responsive: "`FormRoot` is a single column, as wide as its container up to 360px, with 16px between fields. Widen it with `class` for longer inputs. `FormActions` keeps the button and status on one row, 12px apart, and wraps them when the row is too narrow.",
  aiNotes: [
    "`Form` doesn't validate. Validate in `update` when `Submitted` arrives, and mark each bad field with a `Field`'s `invalid` prop.",
    "`Submitted` carries `fields` and `entries` from the named controls. If the values are already in the model, ignore the payload and read the model.",
    "The submit button needs `props: { type: \"submit\" }`. A `Button`'s default type is `\"button\"`, which doesn't submit.",
    "Don't give a password input a `name`: every submitted value is in the message log. Keep it in the model as `Schema.Redacted`.",
    "Keep `FormStatus` in the view at all times, with empty text when there's nothing to say.",
    "Don't use a positive `tabindex` to change which error gets focus; document order decides."
  ],
  related: ["field", "fieldset", "input", "button"]
} satisfies Doc
