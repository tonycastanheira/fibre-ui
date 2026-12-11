import { Redacted } from "effect"
import type { Html } from "effect/ui/html"
import { Field, OTPField } from "effect/ui/kit"
import { FieldError, FieldLegend } from "#ui/field"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"

export const meta = { title: "A wrong code", about: "In a `Field` marked `invalid`, every slot gets `aria-invalid` and a red border, and `FieldError` says what to do next." }

export default <Msg>(h: Html.H<Msg>) =>
  Field(h, {
    props: { invalid: true },
    view: (field) =>
      h.div.class("grid justify-items-start gap-1.5").children(
        FieldLegend(h, field).children("Verification code"),
        OTPField(h, {
          props: { value: Redacted.make("482913"), length: 6, disabled: field.disabled },
          view: (otpField) =>
            OTPFieldRoot(h, otpField, { element: field.group(h.div) }).children(
              OTPFieldGroup(h).children(...[0, 1, 2].map((index) => OTPFieldInput(h, otpField, { index, element: field.member(h.input) }))),
              OTPFieldSeparator(h),
              OTPFieldGroup(h).children(...[3, 4, 5].map((index) => OTPFieldInput(h, otpField, { index, element: field.member(h.input) })))
            )
        }),
        FieldError(h, field)?.children("That code has expired. Request a new one.")
      )
  })
