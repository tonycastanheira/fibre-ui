import { Redacted } from "effect"
import { OTPField } from "effect/ui/kit"
import { OTPFieldGroup, OTPFieldInput, otpFieldLabels, OTPFieldRoot, OTPFieldSeparator } from "../../ui/otp-field.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "otp-field",
  english: otpFieldLabels,
  view: (h, labels) =>
    OTPField(h, {
      props: { value: Redacted.make("12"), length: 4 },
      onEmit: { Updated: () => noop, Completed: () => undefined, Rejected: () => undefined },
      view: (otpField) =>
        OTPFieldRoot(h, otpField).attr("aria-label", "Lorem").children(
          OTPFieldGroup(h).children(...[0, 1].map((index) => OTPFieldInput(h, otpField, { index, labels }))),
          OTPFieldSeparator(h),
          OTPFieldGroup(h).children(...[2, 3].map((index) => OTPFieldInput(h, otpField, { index, labels, locale: "pt-BR" })))
        )
    })
} satisfies LabelFixture
