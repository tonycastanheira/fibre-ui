import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { PenLine } from "lucide"
import {
  RichText,
  type RichTextCustomToolOptions,
  RichTextEditable,
  RichTextEditor,
  RichTextEditorEvents,
  RichTextEditorRoot,
  RichTextLinkForm,
  type RichTextTool,
  RichTextToolbar,
  RichTextTools
} from "#ui/rich-text-editor"
import { playground } from "../playground.ts"

const presets = ["full", "basic", "comment"] as const
type Preset = (typeof presets)[number]

// The tools each preset shows. `full` is every tool, the default.
const presetTools: Record<Preset, ReadonlyArray<RichTextTool> | undefined> = {
  full: undefined,
  basic: ["bold", "italic", "underline", "heading2", "bulletList", "orderedList", "link", "undo", "redo"],
  comment: ["bold", "italic", "link", "bulletList"]
}

const signOff: RichTextCustomToolOptions = {
  value: "sign-off",
  label: "Add sign-off",
  icon: PenLine,
  run: (chain) => chain.insertContent("<p>Seen on the ward round.</p>")
}

const Message = UiSchema.TaggedEnum({ Edited: { html: Schema.String } })

// The preview keeps what's typed, as the code does. A new key, when the
// starting text or the placeholder changes, starts the editor again.
const Demo = Html.component({
  name: "PlaygroundRichTextEditor",
  props: Schema.Struct({
    preset: Schema.Literals(presets),
    readOnly: Schema.Boolean,
    invalid: Schema.Boolean,
    placeholder: Schema.String,
    customTool: Schema.Boolean,
    content: Schema.String
  }),
  model: Schema.Struct({ html: Schema.String }),
  message: Message
}).make({
  init: ($) => ({ html: $.props.content }),
  update: { Edited: (_, { html }) => ({ html }) },
  view: (h) => {
    const tools = presetTools[h.props.preset]
    const props = {
      label: "Handover notes",
      content: h.props.content,
      ...(h.props.placeholder === "" ? {} : { placeholder: h.props.placeholder }),
      ...(h.props.readOnly ? { editable: false } : {}),
      ...(h.props.invalid ? { invalid: true, describedBy: "notes-error" } : {})
    }
    const onEmit = (event: typeof RichTextEditorEvents.Type) => (event._tag === "Changed" ? Message.Edited({ html: event.content.html }) : undefined)
    return h.div.class("grid w-full gap-1.5").children(
      h.props.customTool
        ? RichText(h, {
          key: "notes",
          props,
          onEmit,
          view: (editor) =>
            RichTextEditorRoot(h, editor).children(
              RichTextToolbar(h, editor, { tools: [...(tools ?? RichTextTools), signOff] }),
              RichTextLinkForm(h, editor),
              RichTextEditable(h, editor)
            )
        })
        : RichTextEditor(h, { key: "notes", props: { ...props, ...(tools === undefined ? {} : { tools }) }, onEmit }),
      h.props.invalid
        ? h.p.attr("id", "notes-error").class("m-0 text-xs font-medium text-destructive").children("Say what was handed over.")
        : null
    )
  }
})

const initialContent = "<h2>Bed 4</h2><p>Comfortable overnight. <strong>Allergic to penicillin.</strong></p>"

export default playground({
  name: "rich-text-editor",
  controls: [
    { kind: "choice", name: "preset", label: "Tools", options: presets, initial: "full" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "invalid", label: "Invalid", initial: false },
    { kind: "toggle", name: "customTool", label: "A tool of your own", initial: false },
    { kind: "text", name: "placeholder", label: "Placeholder", initial: "Write the handover…" },
    { kind: "text", name: "content", label: "Starting text (HTML)", initial: initialContent }
  ],
  render: (h, values) =>
    Demo(h, {
      key: `playground-rich-text-editor-${values.text("content")}-${values.text("placeholder")}`,
      props: {
        preset: presets.find((each) => each === values.text("preset")) ?? "full",
        readOnly: values.on("readOnly"),
        invalid: values.on("invalid"),
        placeholder: values.text("placeholder"),
        customTool: values.on("customTool"),
        content: values.text("content")
      }
    }),
  code: (values) => {
    const preset = presets.find((each) => each === values.text("preset")) ?? "full"
    const tools = presetTools[preset]
    const custom = values.on("customTool")
    const invalid = values.on("invalid")
    const toolList = (names: ReadonlyArray<string>) => `[${names.map((name) => JSON.stringify(name)).join(", ")}]`
    const props = [
      `label: "Handover notes"`,
      `content: ${JSON.stringify(values.text("content"))}`,
      values.text("placeholder") === "" ? "" : `placeholder: ${JSON.stringify(values.text("placeholder"))}`,
      values.on("readOnly") ? "editable: false" : "",
      invalid ? `invalid: true, describedBy: "notes-error"` : "",
      !custom && tools !== undefined ? `tools: ${toolList(tools)}` : ""
    ].filter((part) => part !== "").join(", ")
    const onEmit = `onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined)`
    const editor = custom
      ? `RichText(h, {
    key: "notes",
    props: { ${props} },
    ${onEmit},
    view: (editor) =>
      RichTextEditorRoot(h, editor).children(
        RichTextToolbar(h, editor, { tools: [${tools === undefined ? "...RichTextTools" : toolList(tools).slice(1, -1)}, signOff] }),
        RichTextLinkForm(h, editor),
        RichTextEditable(h, editor)
      )
  })`
      : `RichTextEditor(h, {
    key: "notes",
    props: { ${props} },
    ${onEmit}
  })`
    const preamble = custom
      ? `// import { PenLine } from "lucide"
const signOff: RichTextCustomToolOptions = {
  value: "sign-off",
  label: "Add sign-off",
  icon: PenLine,
  run: (chain) => chain.insertContent("<p>Seen on the ward round.</p>")
}

`
      : ""
    return `${preamble}h.div.class("grid w-full gap-1.5").children(
  ${editor}${invalid ? `,
  h.p.attr("id", "notes-error").children("Say what was handed over.")` : ""}
)`
  }
})
