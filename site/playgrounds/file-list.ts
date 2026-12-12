import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { FileList, fileListFocusAfterRemove, type FileListItem, type FileListItemState } from "#ui/file-list"
import { playground } from "../playground.ts"

const states = ["queued", "uploading", "processing", "ready", "failed"] as const satisfies ReadonlyArray<FileListItemState>

const Message = UiSchema.TaggedEnum({ Removed: { id: Schema.String }, Retried: { id: Schema.String } })

// The first row follows the controls; the others show a spread of states.
const itemsFor = (options: { readonly state: FileListItemState; readonly known: boolean; readonly detail: string }): ReadonlyArray<FileListItem> => [
  {
    id: "handbook",
    name: "Onboarding handbook.pdf",
    kind: "pdf",
    size: 2_400_000,
    state: options.state,
    progress: options.known ? 0.4 : undefined,
    detail: options.detail === "" ? undefined : options.detail,
    error: options.state === "failed" ? "The file is locked with a password." : undefined
  },
  { id: "slides", name: "Induction slides.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
  { id: "page", name: "Hand hygiene guidance", kind: "url", state: "ready" }
]

// With no row left, focus goes to the note that says so, not to the page.
const Note = Html.ref("PlaygroundFileListNote", "p")

// The preview removes and retries rows as the code says, and moves focus
// after a removal.
const Demo = Html.component({
  name: "PlaygroundFileList",
  props: Schema.Struct({
    state: Schema.Literals(states),
    known: Schema.Boolean,
    detail: Schema.String,
    removable: Schema.Boolean,
    retry: Schema.Boolean
  }),
  model: Schema.Struct({ removed: Schema.Array(Schema.String), retried: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ removed: [], retried: [] }),
  update: {
    Removed: ($, { id }) => {
      const shown = itemsFor($.props).filter((item) => !$.model.removed.includes(item.id))
      const next = fileListFocusAfterRemove({ key: "playground", items: shown, id })
      const model = { ...$.model, removed: [...$.model.removed, id] }
      const ref = next ?? (shown.length === 1 ? Note.at("playground") : undefined)
      return ref === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop))
    },
    Retried: ($, { id }) => ({ ...$.model, retried: [...$.model.retried, id] })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-2").children(
      FileList(h, {
        key: "playground",
        label: "Sources",
        items: itemsFor(h.props)
          .filter((item) => !model.removed.includes(item.id))
          .map((item) => (model.retried.includes(item.id) ? { ...item, state: "queued" as const, error: undefined } : item)),
        onRemove: h.props.removable ? (id) => Message.Removed({ id }) : undefined,
        onRetry: h.props.retry ? (id) => Message.Retried({ id }) : undefined
      }),
      itemsFor(h.props).every((item) => model.removed.includes(item.id))
        ? h.p.ref(Note.at("playground")).attr("tabindex", "-1").class("m-0 text-[13px] text-muted-foreground focus:outline-none").children("Every file was removed.")
        : null
    )
})

export default playground({
  name: "file-list",
  controls: [
    { kind: "choice", name: "state", label: "First file", options: states, initial: "uploading" },
    { kind: "toggle", name: "known", label: "Known progress", initial: true },
    { kind: "text", name: "detail", label: "Detail", initial: "" },
    { kind: "toggle", name: "removable", label: "Remove buttons", initial: true },
    { kind: "toggle", name: "retry", label: "Retry button", initial: true }
  ],
  render: (h, values) => {
    const state = states.find((each) => each === values.text("state")) ?? "uploading"
    return Demo(h, {
      // A new key when the first file changes brings removed rows back.
      key: `file-list-playground-${state}`,
      props: {
        state,
        known: values.on("known"),
        detail: values.text("detail"),
        removable: values.on("removable"),
        retry: values.on("retry")
      }
    })
  },
  code: (values) => {
    const state = values.text("state")
    const fields = [
      `id: "handbook"`,
      `name: "Onboarding handbook.pdf"`,
      `kind: "pdf"`,
      `size: 2_400_000`,
      `state: ${JSON.stringify(state)}`,
      values.on("known") ? "progress: 0.4" : "",
      values.text("detail") === "" ? "" : `detail: ${JSON.stringify(values.text("detail"))}`,
      state === "failed" ? `error: "The file is locked with a password."` : ""
    ].filter((part) => part !== "")
    return `FileList(h, {
  key: "sources",
  label: "Sources",
  items: [
    { ${fields.join(", ")} },
    { id: "slides", name: "Induction slides.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
    { id: "page", name: "Hand hygiene guidance", kind: "url", state: "ready" }
  ]${values.on("removable") ? `,
  onRemove: (id) => Msg.Removed({ id })` : ""}${values.on("retry") ? `,
  onRetry: (id) => Msg.Retried({ id })` : ""}
})`
  }
})
