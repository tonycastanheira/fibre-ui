// The deck and its editor. Mounts don't run on TestHost, so each swipe or
// press on the card's frame is answered as the browser would send it; the
// real swipe and 3D turn are checked in Chromium.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { type FlashcardData, FlashcardDeck, FlashcardDeckEditor, flashcardLabels, FlashcardParts } from "../ui/flashcard.ts"

const { TrackCard } = FlashcardParts

const Card = Schema.Struct({ id: Schema.String, front: Schema.String, back: Schema.String })

const Msg = UiSchema.TaggedEnum({
  Flip: {},
  Go: { index: Schema.Number },
  Changed: { cards: Schema.Array(Card) }
})

const deck: ReadonlyArray<FlashcardData> = [
  { id: "a", front: "Handover", back: "Passing care of a patient to the next shift" },
  { id: "b", front: "Triage", back: "Sorting patients by how urgent their need is" },
  { id: "c", front: "Escalation", back: "Asking a more senior colleague for help" }
]

let made = 0

const Page = Html.component({
  name: "FlashcardPage",
  model: Schema.Struct({ current: Schema.Number, flipped: Schema.Boolean, cards: Schema.Array(Card) }),
  message: Msg
}).make({
  init: () => ({ current: 0, flipped: false, cards: deck }),
  update: {
    Flip: ($) => ({ ...$.model, flipped: !$.model.flipped }),
    // The app's half of the contract: a new card shows its front.
    Go: ($, { index }) => ({ ...$.model, current: index, flipped: false }),
    Changed: ($, { cards }) => ({ ...$.model, cards })
  },
  view: (h, model) =>
    h.main.children(
      FlashcardDeck(h, {
        id: "terms",
        label: "Ward terms",
        cards: deck,
        current: model.current,
        flipped: model.flipped,
        onFlip: () => Msg.Flip(),
        onGo: (index) => Msg.Go({ index })
      }),
      FlashcardDeckEditor(h, {
        id: "editor",
        cards: model.cards,
        onChange: (cards) => Msg.Changed({ cards }),
        onNewCardId: () => `new-${++made}`
      }),
      h.output.attr("data-cards", model.cards.map((card) => `${card.id}=${card.front}/${card.back}`).join(","))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })
const front = (term: string) => button(`Term: ${term}. Press to show the meaning`)
const back = (meaning: string) => button(`Meaning: ${meaning}. Press to show the term`)
const said = Locator.inside(HtmlLocator.role("region", { name: "Ward terms" }), Locator.attr("aria-live", "polite"))
const position = Locator.attr("data-position")
const output = Locator.tag("output")
// The editor's cards as `id=front/back`, joined by commas, match `pattern`.
const cardsAre = (pattern: RegExp) => Locator.and(output, Locator.attr("data-cards", pattern))

describe("FlashcardDeck", () => {
  test("is a region named by its label, showing the first card's term", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Ward terms" })).toHaveCount(1)
        yield* p.expect(front("Handover")).toHaveCount(1)
        yield* p.expect(position).toHaveText("1 of 3")
      })
    ))

  test("flips with a click on the button, and says the side that came into view", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(front("Handover"))
        yield* p.expect(back("Passing care of a patient to the next shift")).toHaveCount(1)
        yield* p.expect(said).toHaveText("Meaning: Passing care of a patient to the next shift")
        yield* p.click(back("Passing care of a patient to the next shift"))
        yield* p.expect(front("Handover")).toHaveCount(1)
        yield* p.expect(said).toHaveText("Term: Handover")
      })
    ))

  test("is a native button, so Space and Enter flip it as a click does", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(front("Handover"), Locator.tag("button"))).toHaveAttribute("type", "button")
        yield* p.focus(front("Handover"))
        yield* p.expect(front("Handover")).toBeFocused()
      })
    ))

  test("a press on the card's frame flips it too", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.mounted(TrackCard, "flip")
        yield* p.expect(back("Passing care of a patient to the next shift")).toHaveCount(1)
      })
    ))

  test("turns in 3D over the slow duration, and not at all with reduced motion", () =>
    play((p) =>
      Effect.gen(function*() {
        const turner = Locator.inside(front("Handover"), Locator.attr("aria-hidden", "true"))
        yield* p.expect(Locator.and(turner, Locator.className("transform-3d"), Locator.className("duration-(--duration-slow)")))
          .toHaveCount(1)
        yield* p.expect(Locator.and(turner, Locator.className("motion-reduce:transition-none"))).toHaveCount(1)
        yield* p.expect(Locator.and(turner, Locator.className("rotate-y-180"))).toHaveCount(0)
        yield* p.click(front("Handover"))
        const turned = Locator.inside(back("Passing care of a patient to the next shift"), Locator.attr("aria-hidden", "true"))
        yield* p.expect(Locator.and(turned, Locator.className("rotate-y-180"))).toHaveCount(1)
      })
    ))

  test("Next and Previous move through the deck, and a new card shows its front", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(front("Handover"))
        yield* p.click(button("Next"))
        yield* p.expect(front("Triage")).toHaveCount(1)
        yield* p.expect(position).toHaveText("2 of 3")
        yield* p.click(button("Next"))
        yield* p.expect(front("Escalation")).toHaveCount(1)
        // The last card: Next stays focusable but sends nothing.
        yield* p.expect(button("Next")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(button("Previous"))
        yield* p.expect(front("Triage")).toHaveCount(1)
      })
    ))

  test("a swipe to the left brings the next card, to the right the previous", () =>
    play((p) =>
      Effect.gen(function*() {
        // On the first card only a swipe to the left is followed.
        yield* p.expectMount(TrackCard({ directions: ["left"] }))
        yield* p.expect(button("Previous")).toHaveAttribute("aria-disabled", "true")
        yield* p.mounted(TrackCard, "left")
        yield* p.expect(front("Triage")).toHaveCount(1)
        yield* p.expectMount(TrackCard({ directions: ["left", "right"] }))
        yield* p.mounted(TrackCard, "right")
        yield* p.expect(front("Handover")).toHaveCount(1)
      })
    ))
})

// Numbers in Eastern Arabic digits, to show `locale` reaches every number.
const ArabicPage = Html.component({ name: "FlashcardArabicPage", model: Schema.Struct({}), message: Msg }).make({
  init: () => ({}),
  update: { Flip: ($) => $.model, Go: ($) => $.model, Changed: ($) => $.model },
  view: (h) =>
    h.main.children(
      FlashcardDeck(h, {
        id: "arabic",
        label: "Arabic deck",
        cards: deck,
        current: 1,
        flipped: false,
        onFlip: () => Msg.Flip(),
        onGo: (index) => Msg.Go({ index }),
        locale: "ar-EG"
      }),
      FlashcardDeckEditor(h, {
        id: "arabic-editor",
        cards: deck.slice(0, 2),
        onChange: (cards) => Msg.Changed({ cards }),
        onNewCardId: () => "unused",
        locale: "ar-EG"
      })
    )
})
const mountArabic = HtmlPlay.make(ArabicPage, {})

describe("locale", () => {
  test("writes the position and the editor's card numbers for the locale", () =>
    Effect.runPromise(mountArabic.pipe(Effect.flatMap((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.inside(Locator.attr("id", "arabic"), position)).toHaveText("٢ of ٣")
        yield* p.expect(button("Remove card ٢")).toHaveCount(1)
        yield* p.expect(Locator.inside(Locator.attr("id", "arabic-editor"), Locator.attr("data-remove"))).toHaveCount(2)
      })
    ), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>))
})

describe("flashcardLabels", () => {
  test("the card's name ends the side's text with one full stop", () => {
    expect(flashcardLabels.flip({ text: "Too little oxygen.", flipped: true })).toBe("Meaning: Too little oxygen. Press to show the term")
    expect(flashcardLabels.flip({ text: "Hypoxia", flipped: false })).toBe("Term: Hypoxia. Press to show the meaning")
  })
})

describe("FlashcardDeckEditor", () => {
  const field = (name: string, card: string) => Locator.inside(Locator.attr("data-row", card), HtmlLocator.role("textbox", { name }))

  test("lists the cards in a named list, each with a term and a meaning field", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("list", { name: "Cards" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("textbox", { name: "Term" })).toHaveCount(3)
        yield* p.expect(HtmlLocator.role("textbox", { name: "Meaning" })).toHaveCount(3)
        yield* p.expect(button("Move Card 1: Handover")).toHaveCount(1)
      })
    ))

  test("edits a card's term and meaning", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(field("Term", "a"), "Shift handover")
        yield* p.expect(cardsAre(/^a=Shift handover\/Passing/)).toHaveCount(1)
        yield* p.type(field("Meaning", "b"), "Sorting")
        yield* p.expect(cardsAre(/,b=Triage\/Sorting,/)).toHaveCount(1)
      })
    ))

  test("adds an empty card at the end with a new id, and removes one", () =>
    play((p) =>
      Effect.gen(function*() {
        made = 0
        yield* p.click(button("Add card"))
        yield* p.expect(cardsAre(/,new-1=\/$/)).toHaveCount(1)
        yield* p.expect(button("Move Card 4")).toHaveCount(1)
        yield* p.click(button("Remove card 2"))
        yield* p.expect(cardsAre(/^a=[^,]*,c=[^,]*,new-1=\/$/)).toHaveCount(1)
      })
    ))

  test("moves focus into a new card's term, and after a removal to the card in its place, then to Add", () =>
    play((p) =>
      Effect.gen(function*() {
        made = 0
        yield* p.click(button("Add card"))
        yield* p.expect(field("Term", "new-1")).toBeFocused()
        yield* p.click(button("Remove card 1"))
        yield* p.expect(field("Term", "b")).toBeFocused()
        yield* p.click(button("Remove card 3"))
        yield* p.expect(field("Term", "c")).toBeFocused()
        yield* p.click(button("Remove card 2"))
        yield* p.click(button("Remove card 1"))
        yield* p.expect(button("Add card")).toBeFocused()
      })
    ))

  test("reorders cards with the handle and the arrow keys", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Move Card 1: Handover"))
        yield* p.keydown(button("Move Card 1: Handover"), "ArrowDown")
        yield* p.click(button("Move Card 1: Handover"))
        yield* p.expect(cardsAre(/^b=[^,]*,a=[^,]*,c=/)).toHaveCount(1)
      })
    ))
})
