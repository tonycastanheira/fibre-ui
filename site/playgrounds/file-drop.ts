import { FileDrop } from "effect/ui/kit"
import { FileDropButton, FileDropHint, FileDropIcon, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"
import { playground } from "../playground.ts"

const looks = ["zone", "button"] as const

const uploadIcon = "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"

export default playground({
  name: "file-drop",
  controls: [
    { kind: "choice", name: "look", label: "Look", options: looks, initial: "zone" },
    { kind: "toggle", name: "multiple", label: "Multiple files", initial: true },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "hint", label: "Hint", initial: "PDFs or images, up to 10 MiB each." }
  ],
  render: (h, values) =>
    h.div.class("grid w-full max-w-md justify-items-center gap-2").children(
      FileDrop(h, {
        key: `file-drop-playground-${values.text("look")}`,
        props: { multiple: values.on("multiple"), disabled: values.on("disabled") },
        view: (fileDrop) =>
          values.text("look") === "button"
            ? FileDropButton(h, fileDrop).children(values.on("multiple") ? "Upload files" : "Upload a file")
            : FileDropZone(h, fileDrop).children(
              FileDropIcon(h).children(
                h.svg.attrs({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "aria-hidden": "true" })
                  .children(h.path.attr("d", uploadIcon))
              ),
              FileDropTitle(h).children(
                values.on("multiple") ? "Drop files here, or " : "Drop a file here, or ",
                FileDropTrigger(h, fileDrop).children(values.on("multiple") ? "choose files" : "choose a file")
              ),
              FileDropHint(h).children(values.text("hint"))
            )
      }),
      values.text("look") === "button" ? FileDropHint(h).children(values.text("hint")) : ""
    ),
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
})`
  }
})
