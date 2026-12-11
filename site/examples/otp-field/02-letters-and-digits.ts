import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { OTPField } from "effect/ui/kit"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "#ui/otp-field"

export const meta = { title: "Letters and digits", about: "`validationType: \"alphanumeric\"` for a code such as a booking reference, with `inputMode: \"text\"` so phones show letters. Below 640px the eight slots narrow to 24px and drop the dash, so the row fits a 320px screen." }

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Redacted(Schema.String) } })

const Demo = Html.component({ name: "ExampleOtpFieldLetters", model: Schema.Struct({ code: Schema.Redacted(Schema.String) }), message: Message }).make({
  init: () => ({ code: Redacted.make("") }),
  update: { Updated: (_, { value }) => ({ code: value }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-1.5").children(
      h.label.class("text-[13px] font-medium").attr("for", "otp-field-letters-code").children("Invite code"),
      OTPField(h, {
        props: { value: model.code, length: 8, id: "otp-field-letters-code", validationType: "alphanumeric", inputMode: "text", autoComplete: "off" },
        onEmit: { Updated: ({ value }) => Message.Updated({ value }), Completed: () => undefined, Rejected: () => undefined },
        view: (otpField) =>
          OTPFieldRoot(h, otpField, { class: "max-sm:gap-1" }).children(
            OTPFieldGroup(h).children(...[0, 1, 2, 3].map((index) => OTPFieldInput(h, otpField, { index, class: "uppercase max-sm:w-6" }))),
            OTPFieldSeparator(h, { class: "max-sm:hidden" }),
            OTPFieldGroup(h).children(...[4, 5, 6, 7].map((index) => OTPFieldInput(h, otpField, { index, class: "uppercase max-sm:w-6" })))
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "otp-field-letters" })
