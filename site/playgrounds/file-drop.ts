import { ByteSize, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FileDrop } from "effect/ui/kit"
import { FileDropButton, FileDropHint, FileDropIcon, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { playground } from "../playground.ts"

const looks = ["zone", "button"] as const

const uploadIcon = "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"

const reasons: Record<string, string> = {
  "too-many-files": "Choose one file at a time.",
  "invalid-type": "Only PDFs and images can be added.",
  "file-too-large": "That file is over 10 MiB."
}

const Message = UiSchema.TaggedEnum({ Picked: { names: Schema.Array(Schema.String) }, Rejected: { reason: Schema.String } })

// The preview takes files as the code says: it lists what was added, and
// says why a file was refused in an alert.
const Demo = Html.component({
  name: "PlaygroundFileDrop",
  props: Schema.Struct({ look: Schema.Literals(looks), multiple: Schema.Boolean, disabled: Schema.Boolean, hint: Schema.String }),
  model: Schema.Struct({ names: Schema.Array(Schema.String), error: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ names: [], error: null }),
  update: {
    Picked: ($, { names }) => ({ names: $.props.multiple ? [...$.model.names, ...names] : names, error: null }),
    Rejected: ($, { reason }) => $.evolve({ error: reasons[reason] ?? "That file can't be added." })
  },
  view: (h, model) => {
    const multiple = h.props.multiple
    return h.div.class("grid w-full max-w-md justify-items-center gap-2").children(
      FileDrop(h, {
        key: `file-drop-playground-${h.props.look}`,
        props: { accept: ["image/*", "application/pdf"], multiple, maxSize: ByteSize.mebibytes(10), disabled: h.props.disabled },
        onEmit: {
          Picked: ({ files }) => Message.Picked({ names: files.map(({ name }) => name) }),
          Rejected: ({ reason }) => Message.Rejected({ reason })
        },
        view: (fileDrop) =>
          h.props.look === "button"
            ? FileDropButton(h, fileDrop).children(multiple ? "Upload files" : "Upload a file")
            : FileDropZone(h, fileDrop).children(
              FileDropIcon(h).children(
                h.svg.attrs({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "aria-hidden": "true" })
                  .children(h.path.attr("d", uploadIcon))
              ),
              FileDropTitle(h).children(
                multiple ? "Drop files here, or " : "Drop a file here, or ",
                FileDropTrigger(h, fileDrop).children(multiple ? "choose files" : "choose a file")
              ),
              FileDropHint(h).children(h.props.hint)
            )
      }),
      h.props.look === "button" ? FileDropHint(h).children(h.props.hint) : null,
      model.names.length === 0 ? null : h.p.class("m-0 text-[13px] text-foreground").children(`Added: ${model.names.join(", ")}`),
      model.error === null ? null : h.p.attr("role", "alert").class("m-0 text-[13px] text-destructive").children(model.error)
    )
  }
})

export default playground({
  name: "file-drop",
  controls: [
    { kind: "choice", name: "look", label: "Look", options: looks, initial: "zone" },
    { kind: "toggle", name: "multiple", label: "Multiple files", initial: true },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "hint", label: "Hint", initial: "PDFs or images, up to 10 MiB each." }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when Multiple files changes starts the list over.
      key: `file-drop-playground-${values.on("multiple")}`,
      props: {
        look: looks.find((each) => each === values.text("look")) ?? "zone",
        multiple: values.on("multiple"),
        disabled: values.on("disabled"),
        hint: values.text("hint")
      }
    }),
  code: (values) => {
    const multiple = values.on("multiple")
    const props = ["accept: [\"image/*\", \"application/pdf\"]", multiple ? "multiple: true" : "", "maxSize: ByteSize.mebibytes(10)", values.on("disabled") ? "disabled: true" : ""]
      .filter((part) => part !== "").join(", ")
    const view = values.text("look") === "button"
      ? `FileDropButton(h, fileDrop).children(${JSON.stringify(multiple ? "Upload files" : "Upload a file")})`
      : `FileDropZone(h, fileDrop).children(
      FileDropTitle(h).children(${JSON.stringify(multiple ? "Drop files here, or " : "Drop a file here, or ")}, FileDropTrigger(h, fileDrop).children(${JSON.stringify(multiple ? "choose files" : "choose a file")})),
      FileDropHint(h).children(${JSON.stringify(values.text("hint"))})
    )`
    return `FileDrop(h, {
  props: { ${props} },
  onEmit: {
    Picked: ({ files }) => Msg.AddedFiles({ files: files.map(({ name, size }) => ({ name, size })) }),
    Rejected: ({ reason }) => Msg.RefusedFiles({ reason })
  },
  view: (fileDrop) =>
    ${view}
})${values.text("look") === "button" ? `,
FileDropHint(h).children(${JSON.stringify(values.text("hint"))})` : ""}`
  }
})
