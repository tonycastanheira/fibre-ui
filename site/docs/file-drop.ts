import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Adding files to a form or a page, where people may drag them from their desktop or pick them with the browser's file picker.",
    "An upload area that checks type, size and count before anything is sent, and says why a file was refused.",
    "A compact upload button that also takes dropped files, with `FileDropButton`."
  ],
  whenNotToUse: [
    { text: "Attaching files to a chat message, with a list of what's attached.", instead: "attachments" },
    { text: "Typing a file's path or URL. Use a text field instead.", instead: "input" },
    { text: "Reordering items by dragging.", instead: "sortable-list" }
  ],
  usage: `
import { ByteSize } from "effect"
import { FileDrop } from "effect/ui/kit"
import { FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "#ui/file-drop"

// In the model: \`files: Schema.Array(Schema.Struct({ name: Schema.String, size: Schema.Number }))\`
// and \`error: Schema.NullOr(Schema.String)\`.
// In the messages: \`AddedFiles: { files: Schema.Array(Schema.Struct({ name: Schema.String, size: Schema.Number })) }\`
// and \`RefusedFiles: { reason: Schema.String }\`.
FileDrop(h, {
  key: "attachments",
  props: { accept: ["image/*", "application/pdf"], multiple: true, maxSize: ByteSize.mebibytes(5) },
  onEmit: {
    Picked: ({ files }) => Msg.AddedFiles({ files: files.map(({ name, size }) => ({ name, size })) }),
    Rejected: ({ reason }) => Msg.RefusedFiles({ reason })
  },
  view: (fileDrop) =>
    FileDropZone(h, fileDrop).children(
      FileDropTitle(h).children("Drop files here, or ", FileDropTrigger(h, fileDrop).children("choose files")),
      FileDropHint(h).children("Images or PDFs, up to 5 MiB each.")
    )
})`,
  keyboard: [],
  accessibility: [
    "Dragging has no keyboard equivalent, so always draw `FileDropTrigger` or use `FileDropButton`. The trigger is a native `button`, so it's a Tab stop and `Enter` or `Space` opens the file picker.",
    "The component takes no keys of its own beyond the trigger's native ones.",
    "The trigger's hit area reaches above and below its text, so it is at least 24px tall. Its name is its text. Make it say what it does on its own, such as \"choose files\", since a screen reader may read it out of the sentence around it.",
    "The zone has no role and isn't announced. Put the accepted types and the size limit in `FileDropHint`, so everyone reads them before picking.",
    "Nothing is announced when files are added or refused. Show the files in a list and the reason for a refusal in an element with `role=\"alert\"`, as the demo does.",
    "While files are dragged over it, the zone's dashed border turns solid and brand coloured, and its background takes the brand wash. That's a visual cue for pointer users only.",
    "With `disabled`, the trigger is disabled and loses its underline, and the zone turns grey with a fainter border and a not-allowed cursor, its text still readable; drops are ignored."
  ],
  motion: "The zone's border and background fade to the brand colours over 150ms as files are dragged over it, and the trigger's underline darkens over 150ms on hover. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "The zone fills its container's width and centres its text, which wraps on a narrow screen. Phones and tablets have no drag from a desktop, so the trigger is how people add files there. `FileDropTrigger` looks as tall as its line of text, with a 24px hit area; on touch screens prefer `FileDropButton`, which has a button's height and takes dropped files too.",
  aiNotes: [
    "Handle both `Picked` and `Rejected`. `Rejected` gives a `reason`: `\"too-many-files\"`, `\"invalid-type\"` or `\"file-too-large\"`; turn it into a sentence people understand.",
    "Keep plain facts such as names and sizes in the model. Pass the `File` values from `Picked` to a command to upload them.",
    "Without `multiple: true`, a drop of two or more files is refused whole with `\"too-many-files\"`.",
    "Set `maxSize` with `ByteSize`, such as `ByteSize.mebibytes(5)`, and say the same limit in `FileDropHint`.",
    "Put `FileDropTrigger` inside `FileDropZone`. Don't draw a zone with no trigger.",
    "Inside a `Field`, wrap the trigger's button in `field.control` and pass `disabled: field.disabled`, so the label and error reach it."
  ],
  related: ["attachments", "button", "field", "form", "progress"]
} satisfies Doc
