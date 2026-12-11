import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { type FlashcardData, FlashcardDeck } from "#ui/flashcard"

export const meta = {
  title: "Study a deck",
  about: "Press the card to turn it over. Previous and Next, or a swipe on touch, move through the deck, and every new card starts on its front: `onGo` sets `flipped` back to `false`."
}

const cards: ReadonlyArray<FlashcardData> = [
  { id: "handover", front: "Handover", back: "Passing the care of a patient to the next shift, with what they need to know." },
  { id: "triage", front: "Triage", back: "Sorting patients by how urgently they need care." },
  { id: "escalation", front: "Escalation", back: "Asking a more senior colleague for help when a patient gets worse." },
  { id: "news2", front: "NEWS2", back: "A score from six vital signs that shows when a patient is getting worse." }
]

const Message = UiSchema.TaggedEnum({ Flipped: {}, Went: { index: Schema.Number } })

const Demo = Html.component({
  name: "ExampleFlashcardStudy",
  model: Schema.Struct({ current: Schema.Number, flipped: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ current: 0, flipped: false }),
  update: {
    Flipped: ($) => ({ ...$.model, flipped: !$.model.flipped }),
    Went: (_, { index }) => ({ current: index, flipped: false })
  },
  view: (h, model) =>
    FlashcardDeck(h, {
      id: "example-flashcard-study",
      label: "Ward terms",
      class: "max-w-sm",
      cards,
      current: model.current,
      flipped: model.flipped,
      onFlip: () => Message.Flipped(),
      onGo: (index) => Message.Went({ index })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "flashcard-study" })
