import { Textarea, type TextareaSize } from "#ui/textarea"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<TextareaSize> = ["sm", "default", "lg"]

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
    h.div.class("grid w-full max-w-80 gap-1.5").children(
      h.label.attr("for", "playground-textarea-preview").class("text-[13px] font-medium").children("Handover note"),
      Textarea(h, {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        autoResize: values.on("autoResize"),
        class: values.on("autoResize") ? "max-h-40" : undefined
      })
        .attrs({
          id: "playground-textarea-preview",
          "aria-invalid": values.on("invalid") ? "true" : undefined
        })
        .disabled(values.on("disabled"))
        .value(values.text("value"))
    ),
  code: (values) => {
    const given = options(
      { size: values.text("size"), autoResize: values.on("autoResize"), class: values.on("autoResize") ? "max-h-40" : undefined },
      { size: "default" }
    )
    const attrs = ["id: \"handover\"", values.on("invalid") ? "\"aria-invalid\": \"true\"" : ""].filter((part) => part !== "").join(", ")
    return `h.label.attr("for", "handover").children("Handover note"),
Textarea(h${given === "" ? "" : `, ${given}`})
  .attrs({ ${attrs} })${values.on("disabled") ? "\n  .disabled(true)" : ""}
  .value(model.note)
  .on("input", ({ value }) => Msg.NoteTyped({ value }))`
  }
})
