import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Image, ListChecks, Scissors, Sparkles, Type } from "lucide"
import { BlockEditor, BlockEditorAddMenu, type BlockOperation, type EditorBlock } from "#ui/block-editor"
import { Input } from "#ui/input"
import { QuizQuestionData, QuizQuestionEditor } from "#ui/quiz-question"
import { RichTextEditor } from "#ui/rich-text-editor"

export const meta = {
  title: "A lesson",
  about:
    "The app registers three block types: text (the rich text editor, where \"/\" in an empty paragraph opens the add menu), an image with its description, and a quiz question. Drag a handle, or press Alt with an arrow key, to move a block. Shorten and Regenerate pretend to call the AI for two seconds. Delete a block, then press Undo."
}

const Block = Schema.Struct({
  id: Schema.String,
  type: Schema.String,
  text: Schema.String,
  question: Schema.optionalKey(QuizQuestionData),
  generating: Schema.Boolean,
  // Goes up when the AI replaces the text, so the rich text editor takes it in.
  revision: Schema.Number
})
type Block = typeof Block.Type

const Message = UiSchema.TaggedEnum({
  Operated: { operation: Schema.Any },
  Wrote: { id: Schema.String, text: Schema.String },
  Questioned: { id: Schema.String, question: QuizQuestionData },
  Asked: { id: Schema.String },
  Acted: { id: Schema.String, action: Schema.String },
  Finished: { id: Schema.String, action: Schema.String },
  Undid: {}
})

// The AI's stand-in: two seconds, then a result.
const Pretend = Command.make("example/BlockEditorPretend", { args: { id: Schema.String, action: Schema.String } }, ({ action, id }) =>
  Effect.sleep("2 seconds").pipe(Effect.as(Message.Finished({ id, action }))))

const question = (id: string): QuizQuestionData => ({
  id,
  kind: "single",
  prompt: "When do you clean your hands?",
  options: [{ id: `${id}-before`, text: "Before and after touching a patient" }, { id: `${id}-end`, text: "At the end of a shift" }],
  correct: [`${id}-before`]
})

// Counts the options the quiz editors add, so no id is used twice.
let options = 0

const firstWords = (text: string) => {
  const words = text.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter((word) => word !== "")
  return words.length === 0 ? "Empty" : words.slice(0, 4).join(" ") + (words.length > 4 ? "…" : "")
}

const labelOf = (block: Block) =>
  block.type === "text"
    ? `Text: ${firstWords(block.text)}`
    : block.type === "image"
    ? `Image: ${firstWords(block.text)}`
    : `Quiz question: ${firstWords(block.question?.prompt ?? "")}`

const Demo = Html.component({
  name: "ExampleBlockEditorLesson",
  model: Schema.Struct({
    blocks: Schema.Array(Block),
    made: Schema.Number,
    // The last deleted block and where it was, for Undo.
    deleted: Schema.NullOr(Schema.Struct({ block: Block, index: Schema.Number }))
  }),
  message: Message
}).make({
  init: () => ({
    blocks: [
      { id: "intro", type: "text", text: "<p>Clean hands stop infections spreading between patients.</p>", generating: false, revision: 0 },
      { id: "poster", type: "image", text: "The five moments for hand hygiene", generating: false, revision: 0 },
      { id: "check", type: "quiz", text: "", question: question("check"), generating: false, revision: 0 }
    ],
    made: 0,
    deleted: null
  }),
  update: {
    // One operation at a time: the app applies it and would save that block.
    Operated: ($, { operation }) => {
      const op = operation as BlockOperation
      const { blocks } = $.model
      if (op.op === "insert") {
        const id = `block-${$.model.made + 1}`
        const block: Block = { id, type: op.type, text: "", generating: false, revision: 0, ...(op.type === "quiz" ? { question: question(id) } : {}) }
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
    Wrote: ($, { id, text }) => ({ ...$.model, blocks: $.model.blocks.map((block) => (block.id === id ? { ...block, text } : block)) }),
    Questioned: ($, { id, question }) => ({
      ...$.model,
      blocks: $.model.blocks.map((block) => (block.id === id ? { ...block, question } : block))
    }),
    Asked: ($, { id }) => $.set($.model).run(BlockEditorAddMenu.make({ editor: "example-lesson", after: id })),
    Acted: ($, { action, id }) =>
      $.set({ ...$.model, blocks: $.model.blocks.map((block) => (block.id === id ? { ...block, generating: true } : block)) })
        .run(Pretend.make({ id, action })),
    Finished: ($, { action, id }) => ({
      ...$.model,
      blocks: $.model.blocks.map((block) =>
        block.id !== id
          ? block
          : {
            ...block,
            generating: false,
            revision: block.revision + 1,
            text: block.type === "text"
              ? action === "shorten" ? "<p>Clean hands stop infections.</p>" : "<p>Washing your hands is the best way to protect patients.</p>"
              : block.text
          }
      )
    }),
    Undid: ($) => {
      const deleted = $.model.deleted
      if (deleted === null) return $.model
      const { blocks } = $.model
      return { ...$.model, deleted: null, blocks: [...blocks.slice(0, deleted.index), deleted.block, ...blocks.slice(deleted.index)] }
    }
  },
  view: (h, model) => {
    const blockOf = (id: string) => model.blocks.find((block) => block.id === id)
    const blocks: ReadonlyArray<EditorBlock> = model.blocks.map((block) => ({
      id: block.id,
      type: block.type,
      label: labelOf(block),
      generating: block.generating
    }))
    return h.div.class("w-full max-w-2xl").children(
      BlockEditor(h, {
        key: "example-lesson",
        label: "Hand hygiene",
        blocks,
        types: {
          text: {
            name: "Text",
            icon: Type,
            view: (id) =>
              RichTextEditor(h, {
                key: `text-${id}`,
                props: {
                  label: "Text",
                  content: blockOf(id)?.text ?? "",
                  revision: blockOf(id)?.revision ?? 0,
                  tools: ["bold", "italic", "bulletList", "link"],
                  placeholder: "Type, or press / to add a block",
                  slashMenu: true,
                  contentClass: "min-h-16"
                },
                onEmit: (event) =>
                  event._tag === "Changed"
                    ? Message.Wrote({ id, text: event.content.html })
                    : event._tag === "Slash"
                    ? Message.Asked({ id })
                    : undefined
              })
          },
          image: {
            name: "Image",
            icon: Image,
            view: (id) =>
              h.div.class("grid gap-2").children(
                h.div
                  .class("grid aspect-[3/1] place-items-center rounded-md border border-dashed bg-muted text-muted-foreground")
                  .attrs({ role: "img", "aria-label": blockOf(id)?.text || "No picture yet" })
                  .children(h.span.attr("aria-hidden", "true").children("Picture")),
                Input(h, {
                  size: "sm",
                  props: { value: blockOf(id)?.text ?? "" },
                  onUpdate: ({ value }) => Message.Wrote({ id, text: value })
                }).attrs({ "aria-label": "Description", placeholder: "Describe the picture" })
              )
          },
          quiz: {
            name: "Quiz question",
            icon: ListChecks,
            view: (id) =>
              QuizQuestionEditor(h, {
                id: `quiz-${id}`,
                question: blockOf(id)?.question ?? question(id),
                onChange: (changed) => Message.Questioned({ id, question: changed }),
                onNewOptionId: () => `${id}-option-${++options}`
              })
          }
        },
        onOperation: (operation) => Message.Operated({ operation }),
        actions: [
          { id: "shorten", label: "Shorten", icon: Scissors, for: ["text"] },
          { id: "regenerate", label: "Regenerate", icon: Sparkles }
        ],
        onAction: (id, action) => Message.Acted({ id, action }),
        onUndo: () => Message.Undid()
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "block-editor-lesson" })
