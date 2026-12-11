import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input, type InputSize } from "#ui/input"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<InputSize> = ["sm", "default", "lg"]

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

// The preview keeps its own value, so typing in it works as the code says.
// The Value control sets where it starts.
const Demo = Html.component({
  name: "PlaygroundInput",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    value: Schema.String,
    invalid: Schema.Boolean,
    readOnly: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ value: Schema.String }),
  message: Message
}).make({
  init: ($) => ({ value: $.props.value }),
  update: { Typed: (_, { value }) => ({ value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-72 gap-1.5").children(
      h.label.attr("for", "playground-input-preview").class("text-[13px] font-medium").children("Email"),
      Input(h, {
        size: h.props.size,
        props: { value: model.value, disabled: h.props.disabled },
        onUpdate: ({ value }) => Message.Typed({ value })
      }).attrs({
        id: "playground-input-preview",
        type: "email",
        "aria-invalid": h.props.invalid ? "true" : undefined,
        "aria-describedby": h.props.invalid ? "playground-input-error" : undefined,
        readonly: h.props.readOnly ? "" : undefined
      }),
      h.props.invalid
        ? h.p.attr("id", "playground-input-error").class("m-0 text-xs font-medium text-destructive").children("Enter an email like name@example.com.")
        : null
    )
})

export default playground({
  name: "input",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "value", label: "Value", initial: "ward-7@example.com" }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when the Value control changes starts the preview there.
      key: `playground-input-${values.text("value")}`,
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        value: values.text("value"),
        invalid: values.on("invalid"),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const given = options({ size: values.text("size") }, { size: "default" })
    const props = values.on("disabled") ? "{ value: model.email, disabled: true }" : "{ value: model.email }"
    const attrs = [
      "id: \"email\"",
      "type: \"email\"",
      values.on("invalid") ? "\"aria-invalid\": \"true\", \"aria-describedby\": \"email-error\"" : "",
      values.on("readOnly") ? "readonly: \"\"" : ""
    ].filter((part) => part !== "").join(", ")
    return `h.label.attr("for", "email").children("Email"),
Input(h, {
  ${given === "" ? "" : `${given.slice(2, -2)},\n  `}props: ${props},
  onUpdate: ({ value }) => Msg.EmailTyped({ value })
}).attrs({ ${attrs} })${values.on("invalid") ? `,
h.p.attr("id", "email-error").children("Enter an email like name@example.com.")` : ""}`
  }
})
