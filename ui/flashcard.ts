import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Mount, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Button as KitButton, Swipe } from "effect/ui/kit"
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide"
import { cn } from "#lib/cn"
import { Button } from "#ui/button"
import { cardVariants } from "#ui/card"
import { Icon } from "#ui/icon"
import { Input } from "#ui/input"
import { SortableList, type SortableListLabels, sortableListLabels } from "#ui/sortable-list"
import { Textarea } from "#ui/textarea"

/** One card: a term on the front and its meaning on the back. */
export interface FlashcardData {
  /** Unique in the deck. It keys the card, so a new card always starts on its front. */
  readonly id: string
  /** The term, such as "Onboarding". */
  readonly front: string
  /** What the term means. */
  readonly back: string
}

/** Every piece of text the deck and its editor show or say to a screen reader. Pass your own to translate them. */
export type FlashcardLabels = {
  /** The button that goes back one card. */
  readonly previous: string
  /** The button that goes on one card. */
  readonly next: string
  /** Where the deck is, under the card, from numbers already written for the locale, such as "2 of 12". */
  readonly position: (options: { readonly current: string; readonly count: string }) => string
  /** The front's caption, and the editor's label for the front field. */
  readonly front: string
  /** The back's caption, and the editor's label for the back field. */
  readonly back: string
  /** The card button's name: which side shows, its text, and what a press does. */
  readonly flip: (options: { readonly text: string; readonly flipped: boolean }) => string
  /** What a screen reader hears when a side comes into view: its caption and its text. */
  readonly shown: (options: { readonly side: string; readonly text: string }) => string
  /** What the deck shows when it has no cards. */
  readonly empty: string
  /** The name of the editor's list of cards. */
  readonly cards: string
  /** A card's name in the editor, for its handle and what is said as it moves. `position` is already written for the locale; `front` is empty until it is typed. */
  readonly card: (options: { readonly position: string; readonly front: string }) => string
  /** The editor's button that adds a card at the end. */
  readonly add: string
  /** The name of a card's remove button in the editor, from its place already written for the locale. */
  readonly remove: (options: { readonly position: string }) => string
  /** What the editor shows when there are no cards. */
  readonly noCards: string
  /** The editor's words for moving a card, passed to `sortable-list`. */
  readonly reorder: Partial<SortableListLabels>
}

// Ends the text with a full stop, unless it already ends a sentence.
const sentence = (text: string) => (/[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`)

/** The English defaults. */
export const flashcardLabels: FlashcardLabels = {
  previous: "Previous",
  next: "Next",
  position: ({ count, current }) => `${current} of ${count}`,
  front: "Term",
  back: "Meaning",
  flip: ({ flipped, text }) =>
    flipped ? `Meaning: ${sentence(text)} Press to show the term` : `Term: ${sentence(text)} Press to show the meaning`,
  shown: ({ side, text }) => `${side}: ${text}`,
  empty: "This deck has no cards yet",
  cards: "Cards",
  card: ({ front, position }) => (front.trim() === "" ? `Card ${position}` : `Card ${position}: ${front}`),
  add: "Add card",
  remove: ({ position }) => `Remove card ${position}`,
  noCards: "No cards yet. Add the first one.",
  reorder: sortableListLabels
}

/** What the card's frame reports: a press on the card, or a swipe that let go to one side. */
type Gesture = "flip" | "left" | "right"

/**
 * Swipes and pointer presses on the card's frame. A swipe can't start on a
 * button, so the card button lets the pointer through to its frame, and a
 * press on the frame flips the card. A press that ends a swipe doesn't flip
 * it. After a swipe that lets go, the card is put back: the deck moves on by
 * drawing the next card under a new key.
 */
const TrackCard = Mount.makeStream(
  "fibre/FlashcardTrackCard",
  { args: { directions: Schema.Array(Swipe.Direction) } },
  (node: HTMLElement, args, changes) => {
    let swiped = false
    const presses = Stream.callback<Gesture>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const down = () => {
            swiped = false
          }
          // Only a press on the frame itself: a click on the button, from the keyboard or a screen
          // reader, is the button's own, and it flips the card through its `onPress`.
          const click = (event: MouseEvent) => {
            if (event.target === node && !swiped) Queue.offerUnsafe(queue, "flip")
          }
          node.addEventListener("pointerdown", down)
          node.addEventListener("click", click)
          return () => {
            node.removeEventListener("pointerdown", down)
            node.removeEventListener("click", click)
          }
        }),
        (stop) => Effect.sync(stop)
      )
    )
    const swipes = Swipe.trackSwipe(node, args, changes).pipe(
      Stream.tap((event) =>
        Effect.sync(() => {
          swiped = true
          if (event._tag === "Dismissed") {
            node.removeAttribute("data-swipe-direction")
            node.style.removeProperty("--swipe-movement-x")
          }
        })
      ),
      Stream.filter((event) => event._tag === "Dismissed"),
      Stream.map((event): Gesture => (event.direction === "left" ? "left" : "right"))
    )
    return Stream.merge(presses, swipes)
  }
)

/** The deck's moving parts, for tests: answer `TrackCard` with the message a press or swipe sends. */
export const FlashcardParts = { TrackCard }

const faceClasses =
  "col-start-1 row-start-1 grid min-h-44 content-center gap-2 px-5 text-center backface-hidden " +
  "group-hover/frame:shadow-md transition-shadow duration-(--duration-fast) motion-reduce:transition-none"

/**
 * A deck of flashcards shown one at a time. The card is a button: a click,
 * `Space` or `Enter` turns it over in 3D to show the other side. Previous and
 * Next buttons, and a swipe to either side on touch, move through the deck.
 * The side that comes into view is said to a screen reader.
 *
 * It holds no state: pass `current` and `flipped`, and apply `onFlip` and
 * `onGo`. When you apply `onGo`, set `flipped` back to `false`, so the new card
 * shows its front.
 */
export const FlashcardDeck = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the deck's `id`. */
    readonly id: string
    /** The deck's name, such as "Ward terms". Names the deck for a screen reader. */
    readonly label: string
    /** The cards in their order. */
    readonly cards: ReadonlyArray<FlashcardData>
    /** The card shown, from 0. Kept between 0 and the last card. */
    readonly current: number
    /** Whether the card shows its back. */
    readonly flipped: boolean
    /** The message to send when the card is pressed: turn `flipped` over. */
    readonly onFlip: () => Msg
    /** The message to send with the card to show next, from the buttons or a swipe. Set `flipped` to `false` with it. */
    readonly onGo: (index: number) => Msg
    /** Your own wording, such as a translation. */
    readonly labels?: Partial<FlashcardLabels> | undefined
    /** The language the position under the card is written in, as a BCP 47 tag such as "ar-EG". The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...flashcardLabels, ...options.labels }
  const numbers = new Intl.NumberFormat(options.locale)
  const count = options.cards.length
  const index = Math.min(Math.max(0, options.current), Math.max(0, count - 1))
  const card = options.cards[index]
  const deck = h.section.class(cn("grid w-full gap-3", options.class)).attrs({ id: options.id, "aria-label": options.label })
  if (card === undefined) {
    return deck.children(
      h.p.class(cn(cardVariants({ variant: "outline" }), "m-0 min-h-44 justify-center px-5 text-center text-muted-foreground"))
        .children(labels.empty)
    )
  }
  const flipped = options.flipped
  const hasPrevious = index > 0
  const hasNext = index < count - 1
  // Swipe directions are physical: to the left brings the next card, as turning a page does.
  const directions: ReadonlyArray<Swipe.Direction> = [...(hasNext ? ["left" as const] : []), ...(hasPrevious ? ["right" as const] : [])]
  const side = (face: { readonly caption: string; readonly text: string; readonly back: boolean }) =>
    h.div
      .class(cn(cardVariants(), faceClasses, face.back && "rotate-y-180"))
      .attr("data-side", face.back ? "back" : "front")
      .children(
        h.span.class("font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase").children(face.caption),
        h.span.class(cn("text-pretty break-words", face.back ? "text-sm" : "text-lg font-semibold")).children(face.text)
      )
  // At either end the button stays focusable, so focus isn't lost when the last press reaches it.
  const step = (button: { readonly label: string; readonly target: number; readonly enabled: boolean; readonly forward: boolean }) =>
    Button(h, {
      variant: "outline",
      size: "sm",
      props: button.enabled ? {} : { disabled: true, focusableWhenDisabled: true },
      ...(button.enabled ? { onPress: options.onGo(button.target) } : {})
    })
      .attr("data-step", button.forward ? "next" : "previous")
      .children(
        button.forward ? "" : Icon(h, { icon: ChevronLeft, class: "rtl:-scale-x-100" }),
        button.label,
        button.forward ? Icon(h, { icon: ChevronRight, class: "rtl:-scale-x-100" }) : ""
      )
  return deck.children(
    // The frame takes the pointer, so a swipe can start anywhere on the card; keyboard and
    // screen reader presses reach the button inside it.
    h.div
      .key(card.id)
      .class(
        "group/frame relative cursor-pointer touch-pan-y rounded-md select-none " +
          "[translate:var(--swipe-movement-x,0px)_0] transition-[translate] duration-(--duration-fast) ease-standard motion-reduce:transition-none"
      )
      .attr("data-flashcard", card.id)
      .onMount(
        TrackCard({ directions }).pipe(
          Mount.map((gesture) => gesture === "flip" ? options.onFlip() : options.onGo(gesture === "left" ? index + 1 : index - 1))
        )
      )
      .children(
        KitButton(h, {
          element: h.button.class(
            "pointer-events-none block w-full rounded-md p-0 text-start perspective-distant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          ),
          onPress: options.onFlip()
        })
          .attrs({
            "aria-label": labels.flip({ text: flipped ? card.back : card.front, flipped }),
            "data-flipped": flipped ? "" : undefined
          })
          .children(
            h.div
              .class(cn(
                "grid transform-3d transition-transform duration-(--duration-slow) ease-standard motion-reduce:transition-none",
                flipped && "rotate-y-180"
              ))
              .attr("aria-hidden", "true")
              .children(
                side({ caption: labels.front, text: card.front, back: false }),
                side({ caption: labels.back, text: card.back, back: true })
              )
          )
      ),
    h.div.class("flex items-center justify-between gap-3").children(
      step({ label: labels.previous, target: index - 1, enabled: hasPrevious, forward: false }),
      h.p.class("m-0 text-[13px] text-muted-foreground tabular-nums").attr("data-position", "").children(
        labels.position({ current: numbers.format(index + 1), count: numbers.format(count) })
      ),
      step({ label: labels.next, target: index + 1, enabled: hasNext, forward: true })
    ),
    h.div.class("sr-only").attrs({ "aria-live": "polite", "aria-atomic": "true" }).children(
      labels.shown({ side: flipped ? labels.back : labels.front, text: flipped ? card.back : card.front })
    )
  )
}

const moved = (options: { readonly cards: ReadonlyArray<FlashcardData>; readonly from: number; readonly to: number }) => {
  const card = options.cards[options.from]
  if (card === undefined) return options.cards
  const rest = options.cards.filter((_, each) => each !== options.from)
  return [...rest.slice(0, options.to), card, ...rest.slice(options.to)]
}

const TermField = Html.ref("FlashcardEditorTerm", "input")
const AddButton = Html.ref("FlashcardEditorAdd", "button")

// Labels and the id maker hold functions, which a Schema can't describe:
// these check only their shape.
const Labels = Schema.declare((input: unknown): input is FlashcardLabels => typeof input === "object" && input !== null)
const NewId = Schema.declare((input: unknown): input is () => string => typeof input === "function")
const Card = Schema.Struct({ id: Schema.String, front: Schema.String, back: Schema.String })

const EditorMessage = UiSchema.TaggedEnum({
  EditedFront: { id: Schema.String, value: Schema.String },
  EditedBack: { id: Schema.String, value: Schema.String },
  Removed: { id: Schema.String },
  Added: {},
  Reordered: { from: Schema.Number, to: Schema.Number }
})

const EditorEvents = UiSchema.TaggedEnum({ Changed: { cards: Schema.Array(Card) } })

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

// A component only so it can move focus: into a new card's term, and after a
// removal to the card that takes its place, so focus isn't lost with the
// removed button. The cards stay the app's.
const Editor = Html.component({
  name: "FlashcardDeckEditor",
  props: Schema.Struct({
    id: Schema.String,
    cards: Schema.Array(Card),
    labels: Labels,
    newId: NewId,
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({}),
  message: EditorMessage,
  events: EditorEvents
}).make({
  init: () => ({}),
  update: {
    EditedFront: ($, { id, value }) =>
      $.emit(EditorEvents.Changed({ cards: $.props.cards.map((card) => (card.id === id ? { ...card, front: value } : card)) })),
    EditedBack: ($, { id, value }) =>
      $.emit(EditorEvents.Changed({ cards: $.props.cards.map((card) => (card.id === id ? { ...card, back: value } : card)) })),
    // Focus goes to the term of the card that takes its place, or the one
    // before it, or to Add when none is left.
    Removed: ($, { id }) => {
      const at = $.props.cards.findIndex((card) => card.id === id)
      const cards = $.props.cards.filter((card) => card.id !== id)
      const next = cards[Math.min(at, cards.length - 1)]
      return $.emit(EditorEvents.Changed({ cards }))
        .run(focusOn(next === undefined ? AddButton.at($.props.id) : TermField.at(`${$.props.id}:${next.id}`)))
    },
    // The id is made only on a press, not every time the editor is drawn.
    Added: ($) => {
      const id = $.props.newId()
      return $.emit(EditorEvents.Changed({ cards: [...$.props.cards, { id, front: "", back: "" }] }))
        .run(focusOn(TermField.at(`${$.props.id}:${id}`)))
    },
    Reordered: ($, { from, to }) => $.emit(EditorEvents.Changed({ cards: moved({ cards: $.props.cards, from, to }) }))
  },
  view: (h) => {
    const { cards, id, labels } = h.props
    const numbers = new Intl.NumberFormat(h.props.locale)
    const fields = (cardId: string): View.Content<typeof EditorMessage.Type> => {
      const position = cards.findIndex((card) => card.id === cardId) + 1
      const card = cards[position - 1]
      if (card === undefined) return h.span
      const fieldId = (part: string) => `${id}-${card.id}-${part}`
      return h.div.class("flex items-start gap-2").children(
        h.div.class("grid min-w-0 flex-1 gap-2 sm:grid-cols-2").children(
          h.div.class("grid gap-1").children(
            h.label.class("text-xs font-medium text-muted-foreground").attr("for", fieldId("front")).children(labels.front),
            Input(h, {
              size: "sm",
              element: h.input.ref(TermField.at(`${id}:${card.id}`)),
              props: { value: card.front },
              onUpdate: ({ value }) => EditorMessage.EditedFront({ id: card.id, value })
            }).attr("id", fieldId("front"))
          ),
          h.div.class("grid gap-1").children(
            h.label.class("text-xs font-medium text-muted-foreground").attr("for", fieldId("back")).children(labels.back),
            Textarea(h, { size: "sm", autoResize: true, class: "max-h-40" })
              .attr("id", fieldId("back"))
              .value(card.back)
              .on("input", ({ value }) => EditorMessage.EditedBack({ id: card.id, value }))
          )
        ),
        Button(h, { variant: "ghost", size: "icon-sm", class: "mt-5", onPress: EditorMessage.Removed({ id: card.id }) })
          .attrs({ "aria-label": labels.remove({ position: numbers.format(position) }), "data-remove": card.id })
          .children(Icon(h, { icon: Trash2 }))
      )
    }
    return h.div.class(cn("grid w-full gap-3", h.props.class)).attr("id", id).children(
      cards.length === 0
        ? h.p.class("m-0 rounded-md border border-dashed p-4 text-center text-[13px] text-muted-foreground").children(labels.noCards)
        : SortableList(h, {
          key: id,
          label: labels.cards,
          rows: cards.map((card, each) => ({ id: card.id, label: labels.card({ position: numbers.format(each + 1), front: card.front }) })),
          row: fields,
          onReorder: ({ from, to }) => EditorMessage.Reordered({ from, to }),
          labels: labels.reorder
        }),
      Button(h, { variant: "outline", size: "sm", class: "justify-self-start", element: h.button.ref(AddButton.at(id)), onPress: EditorMessage.Added() })
        .attr("data-add", "")
        .children(Icon(h, { icon: Plus }), labels.add)
    )
  }
})

/**
 * The admin's view of a deck: a list of cards, each with a field for its
 * term and one for its meaning, a remove button, and a handle to put it in
 * order by dragging or with the arrow keys (`sortable-list`). An Add button
 * puts an empty card at the end and moves focus into its term. After a
 * removal, focus moves to the term of the card that takes its place, or to
 * Add when none is left.
 *
 * Every change sends `onChange` with the whole new list of cards.
 */
export const FlashcardDeckEditor = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the ids of the fields start with it, and the editor keeps its own state under it. */
    readonly id: string
    /** The cards in their order now. */
    readonly cards: ReadonlyArray<FlashcardData>
    /** The message to send with the cards after an edit, an addition, a removal or a move. */
    readonly onChange: (cards: ReadonlyArray<FlashcardData>) => Msg
    /** Makes the id of a new card. Called only when Add is pressed. */
    readonly onNewCardId: () => string
    /** Your own wording, such as a translation. */
    readonly labels?: Partial<FlashcardLabels> | undefined
    /** The language the cards' numbers are written in, as a BCP 47 tag such as "ar-EG". The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) =>
  Editor(h, {
    key: options.id,
    props: {
      id: options.id,
      cards: options.cards,
      labels: { ...flashcardLabels, ...options.labels },
      newId: options.onNewCardId,
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: { Changed: ({ cards }) => options.onChange(cards) }
  })
