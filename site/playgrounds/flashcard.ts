import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FlashcardDeck, FlashcardDeckEditor, type FlashcardLabels } from "#ui/flashcard"
import { playground } from "../playground.ts"

const views = ["deck", "editor"] as const

const portuguese: Partial<FlashcardLabels> = {
  previous: "Anterior",
  next: "Próximo",
  position: ({ count, current }) => `${current} de ${count}`,
  front: "Termo",
  back: "Significado",
  flip: ({ flipped, text }) =>
    flipped ? `Significado (pressione para ver o termo): ${text}` : `Termo (pressione para ver o significado): ${text}`,
  empty: "Este baralho ainda não tem cartões",
  cards: "Cartões",
  card: ({ front, position }) => (front.trim() === "" ? `Cartão ${position}` : `Cartão ${position}: ${front}`),
  add: "Adicionar cartão",
  remove: ({ position }) => `Remover o cartão ${position}`,
  noCards: "Ainda não há cartões. Adicione o primeiro."
}

const Card = Schema.Struct({ id: Schema.String, front: Schema.String, back: Schema.String })

const Message = UiSchema.TaggedEnum({ Flipped: {}, Went: { index: Schema.Number }, Changed: { cards: Schema.Array(Card) } })

const Preview = Html.component({
  name: "PlaygroundFlashcardPreview",
  props: Schema.Struct({ view: Schema.Literals(views), label: Schema.String, portuguese: Schema.Boolean }),
  model: Schema.Struct({ cards: Schema.Array(Card), made: Schema.Number, current: Schema.Number, flipped: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({
    cards: [
      { id: "card-1", front: "Sepsis", back: "The body's extreme response to an infection, which can damage its own organs." },
      { id: "card-2", front: "Hypoxia", back: "Too little oxygen reaching the body's tissues." },
      { id: "card-3", front: "Tachycardia", back: "A resting heart rate faster than 100 beats a minute." }
    ],
    made: 3,
    current: 0,
    flipped: false
  }),
  update: {
    Flipped: ($) => $.evolve({ flipped: (flipped) => !flipped }),
    Went: ($, { index }) => $.evolve({ current: () => index, flipped: () => false }),
    Changed: ($, { cards }) => ({
      ...$.model,
      cards,
      made: $.model.made + (cards.length > $.model.cards.length ? 1 : 0),
      current: Math.min($.model.current, Math.max(0, cards.length - 1))
    })
  },
  view: (h, model) => {
    const labels = h.props.portuguese ? portuguese : undefined
    return h.div.class("w-md max-w-full").attr("lang", h.props.portuguese ? "pt-BR" : undefined).children(
      h.props.view === "editor"
        ? FlashcardDeckEditor(h, {
          id: "playground-flashcard-editor",
          cards: model.cards,
          onChange: (cards) => Message.Changed({ cards }),
          onNewCardId: () => `card-${model.made + 1}`,
          labels
        })
        : FlashcardDeck(h, {
          id: "playground-flashcard-deck",
          label: h.props.label,
          cards: model.cards,
          current: model.current,
          flipped: model.flipped,
          onFlip: () => Message.Flipped(),
          onGo: (index) => Message.Went({ index }),
          labels
        })
    )
  }
})

export default playground({
  name: "flashcard",
  controls: [
    { kind: "choice", name: "view", label: "View", options: views, initial: "deck" },
    { kind: "text", name: "label", label: "Deck name", initial: "Clinical terms" },
    { kind: "toggle", name: "portuguese", label: "Portuguese labels", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-flashcard-preview",
      props: {
        view: values.text("view") === "editor" ? "editor" : "deck",
        label: values.text("label"),
        portuguese: values.on("portuguese")
      }
    }),
  code: (values) => {
    const labels = values.on("portuguese") ? ",\n  labels: portuguese" : ""
    return values.text("view") === "editor"
      ? `FlashcardDeckEditor(h, {
  id: "terms-editor",
  cards: model.cards,
  onChange: (cards) => Msg.CardsChanged({ cards }),
  onNewCardId: () => crypto.randomUUID()${labels}
})`
      : `FlashcardDeck(h, {
  id: "terms",
  label: ${JSON.stringify(values.text("label"))},
  cards: model.cards,
  current: model.current,
  flipped: model.flipped,
  onFlip: () => Msg.Flipped(),
  // Set flipped back to false here, so the new card shows its front.
  onGo: (index) => Msg.Went({ index })${labels}
})`
  }
})
