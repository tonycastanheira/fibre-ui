import { Input, type InputSize } from "#ui/input"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<InputSize> = ["sm", "default", "lg"]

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
    h.div.class("grid w-full max-w-72 gap-1.5").children(
      h.label.attr("for", "playground-input-preview").class("text-[13px] font-medium").children("Email"),
      Input(h, {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        props: { value: values.text("value"), disabled: values.on("disabled") }
      }).attrs({
        id: "playground-input-preview",
        type: "email",
        "aria-invalid": values.on("invalid") ? "true" : undefined,
        readonly: values.on("readOnly") ? "" : undefined
      })
    ),
  code: (values) => {
    const given = options({ size: values.text("size") }, { size: "default" })
    const props = values.on("disabled") ? "{ value: model.email, disabled: true }" : "{ value: model.email }"
    const attrs = [
      "id: \"email\"",
      "type: \"email\"",
      values.on("invalid") ? "\"aria-invalid\": \"true\"" : "",
      values.on("readOnly") ? "readonly: \"\"" : ""
    ].filter((part) => part !== "").join(", ")
    return `h.label.attr("for", "email").children("Email"),
Input(h, {
  ${given === "" ? "" : `${given.slice(2, -2)},\n  `}props: ${props},
  onUpdate: ({ value }) => Msg.EmailTyped({ value })
}).attrs({ ${attrs} })`
  }
})
