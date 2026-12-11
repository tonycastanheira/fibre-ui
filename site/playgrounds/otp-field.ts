import { Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { OTPField } from "effect/ui/kit"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator, type OTPFieldSize } from "#ui/otp-field"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<OTPFieldSize> = ["default", "lg"]
const lengths = ["4", "6", "8"] as const

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Redacted(Schema.String) } })

// The preview keeps its own code, so typing, pasting and Backspace work as
// the code says. It starts half filled in.
const Demo = Html.component({
  name: "PlaygroundOtpField",
  props: Schema.Struct({
    length: Schema.Number,
    size: Schema.Literals(["default", "lg"]),
    mask: Schema.Boolean,
    disabled: Schema.Boolean,
    label: Schema.String
  }),
  model: Schema.Struct({ code: Schema.Redacted(Schema.String) }),
  message: Message
}).make({
  init: ($) => ({ code: Redacted.make("4821".slice(0, $.props.length / 2)) }),
  update: { Updated: (_, { value }) => ({ code: value }) },
  view: (h, model) => {
    const { length, size } = h.props
    const half = length / 2
    return h.div.class("grid justify-items-start gap-1.5").children(
      h.label.class("text-[13px] font-medium").attr("for", "otp-field-playground-code").children(h.props.label),
      OTPField(h, {
        props: { value: model.code, length, id: "otp-field-playground-code", mask: h.props.mask, disabled: h.props.disabled },
        onEmit: { Updated: ({ value }) => Message.Updated({ value }), Completed: () => undefined, Rejected: () => undefined },
        view: (field) =>
          OTPFieldRoot(h, field).children(
            OTPFieldGroup(h).children(...Array.from({ length: half }, (_, index) => OTPFieldInput(h, field, { index, size }))),
            OTPFieldSeparator(h),
            OTPFieldGroup(h).children(...Array.from({ length: half }, (_, index) => OTPFieldInput(h, field, { index: half + index, size })))
          )
      })
    )
  }
})

export default playground({
  name: "otp-field",
  controls: [
    { kind: "choice", name: "length", label: "Length", options: lengths, initial: "6" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "mask", label: "Mask", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Label", initial: "Verification code" }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when the length changes starts the code over.
      key: `otp-field-playground-${values.text("length")}`,
      props: {
        length: Number(values.text("length")),
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        mask: values.on("mask"),
        disabled: values.on("disabled"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const length = Number(values.text("length"))
    const size = options({ size: values.text("size") }, { size: "default" })
    const flags = options({ mask: values.on("mask"), disabled: values.on("disabled") })
    const half = `[${Array.from({ length: length / 2 }, (_, index) => index).join(", ")}]`
    const second = `[${Array.from({ length: length / 2 }, (_, index) => length / 2 + index).join(", ")}]`
    const slot = `OTPFieldInput(h, otpField, { index${size === "" ? "" : `, ${size.slice(2, -2)}`} })`
    return `h.div.class("grid gap-1.5").children(
  h.label.attr("for", "code").children(${JSON.stringify(values.text("label"))}),
  OTPField(h, {
    props: { value: model.code, length: ${length}, id: "code"${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
    onEmit: {
      Updated: ({ value }) => Msg.CodeTyped({ value }),
      Completed: () => Msg.CodeCompleted(),
      Rejected: () => undefined
    },
    view: (otpField) =>
      OTPFieldRoot(h, otpField).children(
        OTPFieldGroup(h).children(...${half}.map((index) => ${slot})),
        OTPFieldSeparator(h),
        OTPFieldGroup(h).children(...${second}.map((index) => ${slot}))
      )
  })
)`
  }
})
