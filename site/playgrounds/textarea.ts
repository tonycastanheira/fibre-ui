import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Textarea, type TextareaSize } from "#ui/textarea"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<TextareaSize> = ["sm", "default", "lg"]

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

// The preview keeps its own text, so typing in it works as the code says.
// The Value control sets where it starts.
const Demo = Html.component({
  name: "PlaygroundTextarea",
  props: Schema.Struct({
    size: Schema.Literals(["sm", "default", "lg"]),
    autoResize: Schema.Boolean,
    invalid: Schema.Boolean,
    disabled: Schema.Boolean,
    value: Schema.String
  }),
  model: Schema.Struct({ value: Schema.String }),
  message: Message
}).make({
  init: ($) => ({ value: $.props.value }),
  update: { Typed: (_, { value }) => ({ value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-80 gap-1.5").children(
      h.label.attr("for", "playground-textarea-preview").class("text-[13px] font-medium").children("Handover note"),
      Textarea(h, {
        size: h.props.size,
        autoResize: h.props.autoResize,
        class: h.props.autoResize ? "max-h-40" : undefined
      })
        .attrs({
          id: "playground-textarea-preview",
          "aria-invalid": h.props.invalid ? "true" : undefined,
          "aria-describedby": h.props.invalid ? "playground-textarea-error" : undefined
        })
        .disabled(h.props.disabled)
        .value(model.value)
        .on("input", ({ value }) => Message.Typed({ value })),
      h.props.invalid
        ? h.p.attr("id", "playground-textarea-error").class("m-0 text-xs font-medium text-destructive").children("Say which entrance to use instead.")
        : null
    )
})

export default playground({
  name: "textarea",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "toggle", name: "autoResize", label: "Auto-resize", initial: false },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "value", label: "Value", initial: "The east entrance is closed for repairs until Friday." }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when the Value control changes starts the preview there.
      key: `playground-textarea-${values.text("value")}`,
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        autoResize: values.on("autoResize"),
        invalid: values.on("invalid"),
        disabled: values.on("disabled"),
        value: values.text("value")
      }
    }),
  code: (values) => {
    const given = options(
      { size: values.text("size"), autoResize: values.on("autoResize"), class: values.on("autoResize") ? "max-h-40" : undefined },
      { size: "default" }
    )
    const attrs = [
      "id: \"handover\"",
      values.on("invalid") ? "\"aria-invalid\": \"true\", \"aria-describedby\": \"handover-error\"" : ""
    ].filter((part) => part !== "").join(", ")
    return `h.label.attr("for", "handover").children("Handover note"),
Textarea(h${given === "" ? "" : `, ${given}`})
  .attrs({ ${attrs} })${values.on("disabled") ? "\n  .disabled(true)" : ""}
  .value(model.note)
  .on("input", ({ value }) => Msg.NoteTyped({ value }))${values.on("invalid") ? `,
h.p.attr("id", "handover-error").children("Say which entrance to use instead.")` : ""}`
  }
})
