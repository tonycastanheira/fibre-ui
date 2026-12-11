import { FlashcardDeck, FlashcardDeckEditor, flashcardLabels } from "../../ui/flashcard.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Both views: the deck shows its front, its back's caption and the position; the editor its fields and buttons.
export default {
  component: "flashcard",
  english: flashcardLabels,
  view: (h, labels) =>
    h.div.children(
      FlashcardDeck(h, {
        id: "fixture-deck",
        label: "Ward vocabulary",
        cards: [{ id: "a", front: "Sepsis", back: "Infection spreading through the body" }],
        current: 0,
        flipped: false,
        onFlip: () => noop,
        onGo: () => noop,
        labels
      }),
      FlashcardDeck(h, { id: "fixture-empty", label: "Nothing yet", cards: [], current: 0, flipped: true, onFlip: () => noop, onGo: () => noop, labels }),
      FlashcardDeckEditor(h, {
        id: "fixture-editor",
        cards: [{ id: "a", front: "Sepsis", back: "Infection spreading through the body" }],
        onChange: () => noop,
        onNewCardId: () => "b",
        labels
      }),
      FlashcardDeckEditor(h, { id: "fixture-none", cards: [], onChange: () => noop, onNewCardId: () => "c", labels })
    )
} satisfies LabelFixture
