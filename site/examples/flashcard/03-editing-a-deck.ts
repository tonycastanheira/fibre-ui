import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { FlashcardDeck, FlashcardDeckEditor } from "#ui/flashcard"

export const meta = {
  title: "Editing a deck",
  about: "The admin's view: type a term and its meaning, add or remove cards, and drag a handle, or press it and use the arrow keys, to change the order. The deck beside it shows the result."
}

const Card = Schema.Struct({ id: Schema.String, front: Schema.String, back: Schema.String })

const Message = UiSchema.TaggedEnum({ Changed: { cards: Schema.Array(Card) }, Flipped: {}, Went: { index: Schema.Number } })

const Demo = Html.component({
  name: "ExampleFlashcardEditor",
  model: Schema.Struct({ cards: Schema.Array(Card), made: Schema.Number, current: Schema.Number, flipped: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({
    cards: [
      { id: "card-1", front: "Hand hygiene", back: "Cleaning your hands before and after every patient contact." },
      { id: "card-2", front: "PPE", back: "Gloves, aprons, masks and eye protection worn to stop infection spreading." }
    ],
    made: 2,
    current: 0,
    flipped: false
  }),
  update: {
    // A new card gets the next number. The app counts how many it has made, so an id is never reused.
    Changed: ($, { cards }) => ({
      ...$.model,
      cards,
      made: $.model.made + (cards.length > $.model.cards.length ? 1 : 0),
      current: Math.min($.model.current, Math.max(0, cards.length - 1))
    }),
    Flipped: ($) => ({ ...$.model, flipped: !$.model.flipped }),
    Went: ($, { index }) => ({ ...$.model, current: index, flipped: false })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]").children(
      FlashcardDeckEditor(h, {
        id: "example-flashcard-editor",
        cards: model.cards,
        onChange: (cards) => Message.Changed({ cards }),
        onNewCardId: () => `card-${model.made + 1}`
      }),
      FlashcardDeck(h, {
        id: "example-flashcard-editor-preview",
        label: "Infection control",
        cards: model.cards,
        current: model.current,
        flipped: model.flipped,
        onFlip: () => Message.Flipped(),
        onGo: (index) => Message.Went({ index })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "flashcard-editor" })
