import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { OTPField } from "effect/ui/kit"
import { OTPFieldInput, OTPFieldRoot } from "#ui/otp-field"

export const meta = { title: "Four large slots", about: "A short PIN in one row with `size: \"lg\"` slots, easier to hit on a tablet at a bedside." }

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Redacted(Schema.String) } })

const Demo = Html.component({ name: "ExampleOtpFieldPin", model: Schema.Struct({ pin: Schema.Redacted(Schema.String) }), message: Message }).make({
  init: () => ({ pin: Redacted.make("") }),
  update: { Updated: (_, { value }) => ({ pin: value }) },
  view: (h, model) =>
    h.div.class("grid justify-items-start gap-1.5").children(
      h.label.class("text-[13px] font-medium").attr("for", "otp-field-pin-code").children("Unlock PIN"),
      OTPField(h, {
        props: { value: model.pin, length: 4, id: "otp-field-pin-code", mask: true, autoComplete: "off" },
        onEmit: { Updated: ({ value }) => Message.Updated({ value }), Completed: () => undefined, Rejected: () => undefined },
        view: (otpField) => OTPFieldRoot(h, otpField).children(...[0, 1, 2, 3].map((index) => OTPFieldInput(h, otpField, { index, size: "lg" })))
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "otp-field-pin" })
