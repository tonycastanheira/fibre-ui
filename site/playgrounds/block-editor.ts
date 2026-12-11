import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Heading, Sparkles, Type } from "lucide"
import { BlockEditor, type BlockOperation } from "#ui/block-editor"
import { playground } from "../playground.ts"

const Block = Schema.Struct({ id: Schema.String, type: Schema.String, text: Schema.String })
type Block = typeof Block.Type

const Message = UiSchema.TaggedEnum({ Operated: { operation: Schema.Any }, Acted: {}, Undid: {} })

const start: ReadonlyArray<Block> = [
  { id: "title", type: "heading", text: "Hand hygiene" },
  { id: "why", type: "text", text: "Clean hands stop infections spreading between patients." },
  { id: "when", type: "text", text: "Clean them before and after every patient contact." }
]

// The preview applies each operation, and Undo brings back the last block deleted.
const Demo = Html.component({
  name: "PlaygroundBlockEditor",
  props: Schema.Struct({ readOnly: Schema.Boolean, generating: Schema.Boolean, actions: Schema.Boolean, empty: Schema.Boolean }),
  model: Schema.Struct({
    blocks: Schema.Array(Block),
    made: Schema.Number,
    deleted: Schema.NullOr(Schema.Struct({ block: Block, index: Schema.Number }))
  }),
  message: Message
}).make({
  init: ($) => ({ blocks: $.props.empty ? [] : start, made: 0, deleted: null }),
  update: {
    Operated: ($, { operation }) => {
      const op = operation as BlockOperation
      const { blocks } = $.model
      if (op.op === "insert") {
        const block: Block = { id: `block-${$.model.made + 1}`, type: op.type, text: op.type === "heading" ? "New heading" : "New paragraph." }
        return { ...$.model, made: $.model.made + 1, blocks: [...blocks.slice(0, op.index), block, ...blocks.slice(op.index)] }
      }
      if (op.op === "delete") {
        const index = blocks.findIndex((block) => block.id === op.id)
        const block = blocks[index]
        return block === undefined ? $.model : { ...$.model, blocks: blocks.filter((each) => each.id !== op.id), deleted: { block, index } }
      }
      const moving = blocks[op.from]
      const rest = blocks.filter((_, index) => index !== op.from)
      return moving === undefined ? $.model : { ...$.model, blocks: [...rest.slice(0, op.to), moving, ...rest.slice(op.to)] }
    },
    // The playground has no AI: an action does nothing here.
    Acted: ($) => $.model,
    Undid: ($) => {
      const deleted = $.model.deleted
      if (deleted === null) return $.model
      const { blocks } = $.model
      return { ...$.model, deleted: null, blocks: [...blocks.slice(0, deleted.index), deleted.block, ...blocks.slice(deleted.index)] }
    }
  },
  view: (h, model) => {
    const textOf = (id: string) => model.blocks.find((block) => block.id === id)?.text ?? ""
    return h.div.class("w-full max-w-xl").children(
      BlockEditor(h, {
        key: "playground-lesson",
        label: "Hand hygiene, playground",
        blocks: model.blocks.map((block, index) => ({
          id: block.id,
          type: block.type,
          label: `${block.type === "heading" ? "Heading" : "Text"}: ${block.text.split(" ").slice(0, 3).join(" ")}…`,
          generating: h.props.generating && index === 1
        })),
        types: {
          heading: { name: "Heading", icon: Heading, view: (id) => h.h3.class("m-0 py-1 text-base font-semibold").children(textOf(id)) },
          text: { name: "Text", icon: Type, view: (id) => h.p.class("m-0 py-1 text-[13px]").children(textOf(id)) }
        },
        onOperation: (operation) => Message.Operated({ operation }),
        ...(h.props.actions
          ? { actions: [{ id: "regenerate", label: "Regenerate", icon: Sparkles }], onAction: () => Message.Acted() }
          : {}),
        onUndo: () => Message.Undid(),
        readOnly: h.props.readOnly
      })
    )
  }
})

export default playground({
  name: "block-editor",
  controls: [
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "generating", label: "Second block generating", initial: false },
    { kind: "toggle", name: "actions", label: "AI action", initial: true },
    { kind: "toggle", name: "empty", label: "Empty lesson", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      // A new key when the lesson is emptied or filled starts it again.
      key: `block-editor-playground-${values.on("empty") ? "empty" : "full"}`,
      props: {
        readOnly: values.on("readOnly"),
        generating: values.on("generating"),
        actions: values.on("actions"),
        empty: values.on("empty")
      }
    }),
  code: (values) =>
    `BlockEditor(h, {
  key: "lesson",
  label: "Hand hygiene, playground",
  blocks: ${values.on("empty") ? "[]" : `model.blocks${values.on("generating") ? ", // one with generating: true" : ""}`},
  types: {
    heading: { name: "Heading", icon: Heading, view: (id) => headingBlock(h, id) },
    text: { name: "Text", icon: Type, view: (id) => textBlock(h, id) }
  },
  onOperation: (operation) => Msg.Operated({ operation }),${
      values.on("actions")
        ? `
  actions: [{ id: "regenerate", label: "Regenerate", icon: Sparkles }],
  onAction: (id, action) => Msg.Rewrite({ id, action }),`
        : ""
    }
  onUndo: () => Msg.Undid()${values.on("readOnly") ? `,
  readOnly: true` : ""}
})`
})
