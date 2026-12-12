import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Layers, Type } from "lucide"
import { BlockEditor, type BlockEditorLabels, type BlockOperation } from "#ui/block-editor"
import { FlashcardDeckEditor, type FlashcardLabels } from "#ui/flashcard"
import { Textarea } from "#ui/textarea"

export const meta = {
  title: "In Portuguese",
  about:
    "`labels` replaces every word the editor shows or says, the sortable list's included. The block types' names come from the app, already translated. This lesson has a plain text block and a deck of flashcards, and no AI actions."
}

const labels: BlockEditorLabels = {
  add: "Adicionar bloco",
  addAfter: ({ label }) => `Adicionar um bloco depois de ${label}`,
  toolbar: ({ label }) => `Ferramentas de ${label}`,
  more: ({ label }) => `Mais opções de ${label}`,
  moveUp: "Mover para cima",
  moveDown: "Mover para baixo",
  delete: "Excluir",
  deleted: "Bloco excluído",
  undo: "Desfazer",
  close: "Fechar",
  notices: ({ label }) => `Alterações em ${label}`,
  empty: "Esta aula ainda não tem blocos",
  addFirst: "Adicionar o primeiro bloco",
  generating: ({ label }) => `Reescrevendo ${label}…`,
  moved: ({ count, label, position }) => `${label} movido para ${position} de ${count}.`,
  reorder: {
    handle: ({ label }) => `Mover ${label}`,
    pickedUp: ({ count, label, position }) =>
      `${label} selecionado, ${position} de ${count}. Use as setas para movê-lo, Enter para soltar, Esc para cancelar.`,
    moved: ({ count, position }) => `${position} de ${count}.`,
    dropped: ({ count, label, position }) => `${label} solto, ${position} de ${count}.`,
    cancelled: ({ count, label, position }) => `Movimento cancelado. ${label} voltou para ${position} de ${count}.`
  }
}

const cardLabels: Partial<FlashcardLabels> = {
  front: "Termo",
  back: "Significado",
  cards: "Cartões",
  card: ({ front, position }) => (front.trim() === "" ? `Cartão ${position}` : `Cartão ${position}: ${front}`),
  add: "Adicionar cartão",
  remove: ({ position }) => `Remover cartão ${position}`,
  noCards: "Nenhum cartão ainda. Adicione o primeiro."
}

const Card = Schema.Struct({ id: Schema.String, front: Schema.String, back: Schema.String })
const Block = Schema.Struct({ id: Schema.String, type: Schema.String, text: Schema.String, cards: Schema.Array(Card) })
type Block = typeof Block.Type

const Message = UiSchema.TaggedEnum({
  Operated: { operation: Schema.Any },
  Wrote: { id: Schema.String, text: Schema.String },
  Carded: { id: Schema.String, cards: Schema.Array(Card) },
  Undid: {}
})

// Counts the cards the decks add, so no id is used twice.
let cardsMade = 0

const Demo = Html.component({
  name: "ExampleBlockEditorPortuguese",
  model: Schema.Struct({
    blocks: Schema.Array(Block),
    made: Schema.Number,
    deleted: Schema.NullOr(Schema.Struct({ block: Block, index: Schema.Number }))
  }),
  message: Message
}).make({
  init: () => ({
    blocks: [
      { id: "abertura", type: "texto", text: "A passagem de plantão é o momento mais arriscado do turno.", cards: [] },
      {
        id: "termos",
        type: "cartoes",
        text: "",
        cards: [
          { id: "sbar", front: "SBAR", back: "Situação, histórico, avaliação e recomendação." },
          { id: "triagem", front: "Triagem", back: "Ordenar os pacientes pela urgência do atendimento." }
        ]
      }
    ],
    made: 0,
    deleted: null
  }),
  update: {
    Operated: ($, { operation }) => {
      const op = operation as BlockOperation
      const { blocks } = $.model
      if (op.op === "insert") {
        const block: Block = { id: `bloco-${$.model.made + 1}`, type: op.type, text: "", cards: [] }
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
    Carded: ($, { cards, id }) => ({ ...$.model, blocks: $.model.blocks.map((block) => (block.id === id ? { ...block, cards } : block)) }),
    Undid: ($) => {
      const deleted = $.model.deleted
      if (deleted === null) return $.model
      const { blocks } = $.model
      return { ...$.model, deleted: null, blocks: [...blocks.slice(0, deleted.index), deleted.block, ...blocks.slice(deleted.index)] }
    }
  },
  view: (h, model) => {
    const blockOf = (id: string) => model.blocks.find((block) => block.id === id)
    const labelOf = (block: Block) => {
      const words = block.text.trim().split(/\s+/).filter((word) => word !== "").slice(0, 4).join(" ")
      return block.type === "texto"
        ? `Texto: ${words === "" ? "vazio" : `${words}…`}`
        : `Cartões: ${block.cards.length}`
    }
    return h.div.class("w-full max-w-2xl").attr("lang", "pt-BR").children(
      BlockEditor(h, {
        key: "example-lesson-portuguese",
        label: "Passagem de plantão",
        blocks: model.blocks.map((block) => ({ id: block.id, type: block.type, label: labelOf(block) })),
        types: {
          texto: {
            name: "Texto",
            icon: Type,
            view: (id) =>
              Textarea(h, { autoResize: true })
                .attrs({ "aria-label": "Texto", placeholder: "Escreva aqui" })
                .value(blockOf(id)?.text ?? "")
                .on("input", ({ value }) => Message.Wrote({ id, text: value }))
          },
          cartoes: {
            name: "Cartões de memorização",
            icon: Layers,
            view: (id) =>
              FlashcardDeckEditor(h, {
                id: `cartoes-${id}`,
                cards: blockOf(id)?.cards ?? [],
                onChange: (cards) => Message.Carded({ id, cards }),
                onNewCardId: () => `cartao-${++cardsMade}`,
                labels: cardLabels
              })
          }
        },
        onOperation: (operation) => Message.Operated({ operation }),
        onUndo: () => Message.Undid(),
        labels
      })
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "block-editor-portuguese" })
