import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A deck of terms to learn by heart in a lesson: the term on the front, its meaning on the back.",
    "Going over short facts one at a time, where people turn a card to check themselves before moving on.",
    "Letting an admin write and order a deck, with `FlashcardDeckEditor`."
  ],
  whenNotToUse: [
    { text: "Checking what someone has learned, with a score.", instead: "quiz-question" },
    { text: "Slides of pictures or content that people only look through.", instead: "carousel" },
    { text: "A list of terms and meanings to read all at once.", instead: "description-list" }
  ],
  usage: `
import { FlashcardDeck, FlashcardDeckEditor } from "#ui/flashcard"

// In the model: \`current: Schema.Number\` and \`flipped: Schema.Boolean\`, and the cards.
// In update: Flipped turns \`flipped\` over; Went sets \`current\` and puts \`flipped\` back to false.
FlashcardDeck(h, {
  id: "ward-terms",
  label: "Ward terms",
  cards: model.cards,
  current: model.current,
  flipped: model.flipped,
  onFlip: () => Msg.Flipped(),
  onGo: (index) => Msg.Went({ index })
})

// The admin's view of the same deck. Save the list it sends.
FlashcardDeckEditor(h, {
  id: "ward-terms-editor",
  cards: model.cards,
  onChange: (cards) => Msg.CardsChanged({ cards }),
  onNewCardId: () => crypto.randomUUID()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the card, then Previous and Next. In the editor, to each card's handle, fields and remove button, then Add card." },
    { keys: ["Space"], action: "On the card, turns it over. On a button, presses it." },
    { keys: ["Enter"], action: "On the card, turns it over. On a button, presses it." },
    { keys: ["Space", "Enter"], action: "On a card's handle in the editor, picks the card up, and drops it again." },
    { keys: ["ArrowUp", "ArrowDown"], action: "With a card picked up in the editor, moves it up or down one place." },
    { keys: ["Escape"], action: "With a card picked up in the editor, puts it back where it was." }
  ],
  accessibility: [
    "The deck is a `section` named by `label`, so it is a region a screen reader can jump to.",
    "The card is a native `button`. Its name says which side shows, the text on it, and what a press does: \"Term: Handover. Press to show the meaning\". The two faces inside it are hidden from screen readers, so the text isn't read twice.",
    "When the card turns over, or a new card comes into view, a polite live region says the side now showing and its text, once.",
    "Previous and Next have their words as well as an arrow. At either end the button stays focusable with `aria-disabled=\"true\"`, so focus isn't lost when the last press reaches the end.",
    "\"3 of 12\" under the card is plain text.",
    "Swiping has buttons that do the same, so nothing depends on a gesture.",
    "In the editor each card is a list item in a list named \"Cards\". Each field has a visible label, and each remove button is named with the card's place, \"Remove card 2\". Moves are said as `sortable-list` says them.",
    "Every word comes from `labels`, so the deck and the editor can be fully translated."
  ],
  motion: "The card turns over in 3D on its vertical axis over the theme's `--duration-slow`. A swiped card follows the finger and slides back over `--duration-fast` if the swipe is too short. With `prefers-reduced-motion: reduce` the card switches sides without turning and nothing slides.",
  responsive: "The deck fills its container's width; give it a `max-w-*` class to keep the card a readable size. Long text wraps on the card, which grows to fit. On touch, swipe the card to the left for the next card and to the right for the previous one; a swipe up or down scrolls the page as usual. The buttons are at least 28px tall. In the editor the two fields sit side by side from the `sm` breakpoint and stack below it.",
  aiNotes: [
    "The deck holds no state. Keep `current` and `flipped` in the model.",
    "When you apply `onGo`, set `flipped` back to `false`, so the new card shows its front.",
    "Swipe directions are physical: to the left always brings the next card, also in a right-to-left page.",
    "`onChange` sends the whole list after every edit, addition, removal or move. Save it as it is; don't merge it with the old list.",
    "`onNewCardId` is called only when Add card is pressed, and must return an id no other card has.",
    "Give every card a stable `id`: the deck draws each card under its id, so a new card never turns from its back.",
    "To translate, pass `labels`. `flip` gets the text and whether the back shows, so a translation can word each side in full.",
    "Pass `locale` to the deck and the editor so the card numbers in `position`, `card` and `remove` are written for the reader's language; those labels get the numbers as text."
  ],
  related: ["carousel", "sortable-list", "card", "swipe", "button"]
} satisfies Doc
