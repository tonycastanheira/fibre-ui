import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { Html, HtmlCommand, type HtmlKeyboard, HtmlSubscription } from "effect/ui/html"
import { Dismissal, Drawer } from "effect/ui/kit"
import { Run } from "fibre-ui"
import { X } from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { ChatComposer, chatComposerRef } from "#ui/chat-composer"
import { ChatMessage, chatMessageLabels, type ChatMessageLabels } from "#ui/chat-message"
import { DrawerBackdrop, DrawerHandle, DrawerPopup, DrawerViewport } from "#ui/drawer"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "#ui/empty"
import { Icon } from "#ui/icon"
import { MessageList, messageListRef } from "#ui/message-list"
import { Citation, Source, Sources, sourcesLabels, type SourcesLabels } from "#ui/sources"
import { Suggestions } from "#ui/suggestions"

/** Every piece of text the tutor panel shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type TutorPanelLabels = {
  /** Names the close button. */
  readonly close: string
  /** The empty state's title, before the first question. */
  readonly emptyTitle: string
  /** The empty state's sentence: what the tutor knows. */
  readonly emptyBody: string
  /** Shown in the empty question field. */
  readonly placeholder: string
  /** Names the question field for a screen reader. Not shown. */
  readonly field: string
  /** The send button's text. */
  readonly send: string
  /** The stop button's text, while the tutor answers. */
  readonly stop: string
  /** Names the conversation for a screen reader. Not shown. */
  readonly conversation: string
  /** The button that scrolls back to the newest message. */
  readonly jump: string
  /** Names the starter questions for a screen reader. Not shown. */
  readonly suggestions: string
  /** Names the bar that resizes the panel. */
  readonly resize: string
  /** The words of each message: who said it, and its copy button. See `ChatMessageLabels`. */
  readonly message: Partial<ChatMessageLabels>
  /** The words of the citations and the sources under an answer. See `SourcesLabels`. */
  readonly sources: Partial<SourcesLabels>
  /** What a screen reader hears as the run starts, waits, fails or stops. See `Run.AnnouncementLabels`. */
  readonly announcement: Partial<Run.AnnouncementLabels>
}

/** The English defaults. */
export const tutorPanelLabels: TutorPanelLabels = {
  close: "Close",
  emptyTitle: "No questions yet",
  emptyBody: "I answer from this course's materials.",
  placeholder: "Ask a question…",
  field: "Your question",
  send: "Send",
  stop: "Stop",
  conversation: "Conversation",
  jump: "Jump to latest",
  suggestions: "Suggested questions",
  resize: "Resize the panel",
  message: chatMessageLabels,
  sources: sourcesLabels,
  announcement: {
    working: "Working.",
    waiting: "Waiting for you.",
    cancelled: "Stopped.",
    failed: (message) => (message === undefined ? "Failed." : `Failed: ${message}`)
  }
}

/** The narrowest the panel gets beside the content, in pixels. */
export const tutorPanelMinWidth = 280

/** The widest the panel gets beside the content, in pixels. */
export const tutorPanelMaxWidth = 560

/** The screens wide enough for the panel to sit beside the content. Narrower ones get a drawer from the bottom. */
export const tutorPanelWideQuery = "(min-width: 1024px)"

/** What `aria-keyshortcuts` on the button that opens the panel should say: Ctrl+J, or ⌘+J on a Mac. */
export const tutorPanelKeyShortcuts = "Control+J Meta+J"

/**
 * The Ctrl+J (⌘+J on a Mac) row that toggles the panel, for the app to bind
 * on the document. It works while typing, and while the drawer is open, so
 * the same keys close it:
 *
 * ```ts
 * subscriptions: () => [HtmlSubscription.shortcuts([tutorPanelShortcut(Msg.ToggledTutor())])]
 * ```
 */
export const tutorPanelShortcut = <Msg>(message: Msg): HtmlKeyboard.Shortcut<Msg> => ({
  key: "j",
  mod: true,
  whileTyping: true,
  whileModal: true,
  message
})

const Opener = Html.ref("TutorPanelOpener", "button")

/**
 * Put this on the button that opens the panel, in the app's view:
 * `h.button.ref(tutorPanelOpenerRef("tutor"))`. `tutorPanelReturnFocus`
 * then gives focus back to it.
 */
export const tutorPanelOpenerRef = (id: string) => Opener.at(id)

/**
 * The Command that gives focus back to the button that opened the panel.
 * Run it from the app's update whenever it closes the panel, from `onClose`
 * or its own shortcut: a ref reaches only the elements of the component that
 * runs the Command, so the panel can't do it for you.
 *
 * ```ts
 * ClosedTutor: ($) => $.set({ ...$.model, tutorOpen: false }).run(tutorPanelReturnFocus("tutor"))
 * ```
 */
export const tutorPanelReturnFocus = (id: string) => HtmlCommand.Focus.make({ ref: tutorPanelOpenerRef(id) }).pipe(Command.asNoop)

/** The question field of the panel with this `id`, to move focus to it from the app. */
export const tutorPanelComposerRef = (id: string) => chatComposerRef(`tutor-${id}`)

// Labels hold functions, which a Schema can't describe: this checks only that
// it's an object, and types it.
const Labels = Schema.declare((input: unknown): input is TutorPanelLabels => typeof input === "object" && input !== null)

const clamp = (width: number) => Math.min(tutorPanelMaxWidth, Math.max(tutorPanelMinWidth, width))

// How far one arrow key moves the bar, in pixels.
const step = 16

const Message = UiSchema.TaggedEnum({
  Widened: { wide: Schema.Boolean },
  Changed: { opened: Schema.Boolean, asked: Schema.Boolean, announced: Schema.optionalKey(Schema.String) },
  Typed: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Picked: { text: Schema.String },
  OpenedSource: { source: Source },
  Closed: {},
  Settled: { open: Schema.Boolean },
  Scrolled: { atEnd: Schema.Boolean },
  Jumped: {},
  Pressed: { x: Schema.Number },
  Moved: { x: Schema.Number },
  Released: {},
  Key: { key: Schema.String }
})

const Events = UiSchema.TaggedEnum({
  Input: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Suggested: { text: Schema.String },
  OpenedSource: { source: Source },
  Closed: {},
  Resized: { width: Schema.Number }
})

/**
 * Escape beside the content: a request each time Escape is pressed while
 * focus is inside the panel. The panel joins the kit's dismissal stack, the
 * one dialogs, popovers and previews share, so a citation's open preview
 * takes Escape first. With focus outside, the panel takes no Escape, and the
 * page keeps its own.
 */
const TrackEscape = Mount.makeStream(
  "fibre/TutorPanelTrackEscape",
  { args: {} },
  (node: HTMLElement) => {
    const argsOf = (inside: boolean): Dismissal.TrackDismissalArgs => ({ reasons: inside ? ["escape-key"] : [] })
    const focus = Stream.callback<Dismissal.TrackDismissalArgs>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const focusIn = () => Queue.offerUnsafe(queue, argsOf(true))
          // Focus moving between the panel's own parts stays inside.
          const focusOut = (event: FocusEvent) => Queue.offerUnsafe(queue, argsOf(node.contains(event.relatedTarget as Node | null)))
          node.addEventListener("focusin", focusIn)
          node.addEventListener("focusout", focusOut)
          return () => {
            node.removeEventListener("focusin", focusIn)
            node.removeEventListener("focusout", focusOut)
          }
        }),
        (stop) => Effect.sync(stop)
      )
    )
    return Dismissal.trackDismissal(node, argsOf(node.contains(node.ownerDocument.activeElement)), focus)
  }
)

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

// The person's and the tutor's messages: reasoning, tool calls and system
// messages aren't the learner's business.
const messagesOf = (run: Run.Run) =>
  run.items.filter((item): item is Run.Message => item._tag === "Message" && (item.role === "user" || item.role === "assistant"))

const asked = (run: Run.Run) => messagesOf(run).filter((message) => message.role === "user").length

// `[id]` in an answer cites `sources[id]`. The text in between and the ids
// alternate, as `split` with a capture group gives them.
const citationPattern = /\[([^[\]\s]+)\]/

const citedIn = (options: { readonly text: string; readonly sources: Readonly<Record<string, Source>> }) =>
  options.text
    .split(citationPattern)
    .filter((part, index) => index % 2 === 1 && options.sources[part] !== undefined)
    .filter((id, index, ids) => ids.indexOf(id) === index)

// The run as a screen reader should hear it: citation markers dropped, with
// the space before them, so a finished answer isn't read out with its `[id]`s.
const spokenRun = (options: { readonly run: Run.Run; readonly sources: Readonly<Record<string, Source>> }): Run.Run => ({
  ...options.run,
  items: options.run.items.map((item) =>
    item._tag === "Message"
      ? { ...item, text: item.text.replace(new RegExp(`\\s*${citationPattern.source}`, "g"), (marker, id: string) => (options.sources[id] === undefined ? marker : "")) }
      : item
  )
})

// Whether the panel sits beside the content, rather than in a drawer.
const sideOf = (options: { readonly props: { readonly layout: "auto" | "side" | "drawer" }; readonly model: { readonly wide: boolean } }) =>
  options.props.layout === "side" || (options.props.layout === "auto" && options.model.wide)

const Component = Html.component({
  name: "TutorPanel",
  props: Schema.Struct({
    id: Schema.String,
    title: Schema.String,
    run: Run.Run,
    draft: Schema.String,
    suggestions: Schema.Array(Schema.String),
    sources: Schema.Record(Schema.String, Source),
    open: Schema.Boolean,
    width: Schema.Number,
    layout: Schema.Literals(["auto", "side", "drawer"]),
    role: Schema.Literals(["complementary", "region"]),
    dir: Schema.Literals(["ltr", "rtl"]),
    labels: Labels,
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    wide: Schema.Boolean,
    atEnd: Schema.Boolean,
    jump: Schema.Number,
    announced: Schema.optionalKey(Schema.String),
    drag: Schema.optionalKey(Schema.Struct({ x: Schema.Number, width: Schema.Number }))
  }),
  message: Message,
  events: Events
}).make({
  init: () => ({ wide: true, atEnd: true, jump: 0 }),
  subscriptions: ({ props }) =>
    props.layout === "auto" ? [HtmlSubscription.onMediaQuery(tutorPanelWideQuery, (wide) => Message.Widened({ wide }))] : [],
  // Opening, a new question and a finished answer each need the
  // model to act: focus, a jump to the bottom, an announcement.
  onPropsChange: (props, previous) => {
    const announced = props.run === previous.run
      ? undefined
      : Run.announcement({
        before: spokenRun({ run: previous.run, sources: previous.sources }),
        after: spokenRun({ run: props.run, sources: props.sources }),
        labels: props.labels.announcement
      })
    const opened = props.open && !previous.open
    const more = asked(props.run) > asked(previous.run)
    return opened || more || announced !== undefined
      ? Message.Changed({ opened, asked: more, ...(announced === undefined ? {} : { announced }) })
      : undefined
  },
  update: {
    Widened: ($, { wide }) => ({ ...$.model, wide }),
    Changed: ($, { announced, asked, opened }) => {
      const model = {
        ...$.model,
        ...(asked ? { jump: $.model.jump + 1 } : {}),
        ...(announced === undefined ? {} : { announced })
      }
      // Opening focuses the field. Closing is the app's: see `tutorPanelReturnFocus`.
      // The drawer moves focus to its first button as it opens, so it takes
      // the field again once the drawer has settled (see `Settled`).
      return opened ? $.set(model).run(focusOn(tutorPanelComposerRef($.props.id))) : model
    },
    Settled: ($, { open }) => (open ? $.set($.model).run(focusOn(tutorPanelComposerRef($.props.id))) : $.model),
    Typed: ($, { value }) => $.emit(Events.Input({ value })),
    Sent: ($) => $.emit(Events.Sent()),
    Stopped: ($) => $.emit(Events.Stopped()),
    // The suggestions go away with the question, so focus goes to the field.
    Picked: ($, { text }) => $.emit(Events.Suggested({ text })).run(focusOn(tutorPanelComposerRef($.props.id))),
    OpenedSource: ($, { source }) => $.emit(Events.OpenedSource({ source })),
    Closed: ($) => $.emit(Events.Closed()),
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) => $.set({ ...$.model, jump: $.model.jump + 1 }).run(focusOn(messageListRef(`tutor-${$.props.id}`))),
    Pressed: ($, { x }) => ({ ...$.model, drag: { x, width: clamp($.props.width) } }),
    // The panel sits at the end of the line: dragging the bar towards the
    // start makes it wider. Right to left, the start is on the right.
    Moved: ($, { x }) => {
      const drag = $.model.drag
      if (drag === undefined) return $.model
      const towardsStart = $.props.dir === "rtl" ? x - drag.x : drag.x - x
      return $.emit(Events.Resized({ width: clamp(drag.width + towardsStart) }))
    },
    Released: ($) => {
      const { drag: _, ...model } = $.model
      return model
    },
    Key: ($, { key }) => {
      const width = clamp($.props.width)
      // The arrow towards the line's start widens the panel.
      const [wider, narrower] = $.props.dir === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"]
      const next = key === wider
        ? width + step
        : key === narrower
        ? width - step
        : key === "Home"
        ? tutorPanelMinWidth
        : key === "End"
        ? tutorPanelMaxWidth
        : undefined
      return next === undefined ? $.model : $.emit(Events.Resized({ width: clamp(next) }))
    }
  },
  view: (h, model) => {
    const props = h.props
    const { id, labels, run, sources } = props
    const side = sideOf({ props, model })
    const messages = messagesOf(run)
    const working = run.status === "working"
    const titleId = `${id}-title`
    const panelId = `${id}-panel`
    const locale = props.locale === undefined ? {} : { locale: props.locale }
    const openSource = (source: Source) => Message.OpenedSource({ source })

    // An answer's text, with each `[id]` it cites drawn as a citation that
    // previews its passage.
    const answer = (message: Run.Message) => {
      const cited = citedIn({ text: message.text, sources })
      const parts = message.text.split(citationPattern)
      return h.span.class("whitespace-pre-wrap").children(
        ...parts.map((part, index) => {
          const source = index % 2 === 1 ? sources[part] : undefined
          return index % 2 === 0
            ? part
            : source === undefined
            ? `[${part}]`
            : Citation(h, {
              key: `${message.id}-cite-${index}`,
              index: cited.indexOf(part) + 1,
              source,
              onOpen: openSource,
              labels: labels.sources,
              ...locale
            })
        })
      )
    }

    const item = (message: Run.Message) => {
      const reply = message.role === "assistant"
      const cited = reply ? citedIn({ text: message.text, sources }).flatMap((each) => sources[each] ?? []) : []
      return h.div.class("grid gap-2").children(
        ChatMessage(h, {
          key: `${id}-${message.id}`,
          message,
          labels: labels.message,
          ...(reply ? { content: answer(message) } : {})
        }),
        cited.length === 0 || message.streaming
          ? ""
          : Sources(h, { sources: cited, onOpen: openSource, labels: labels.sources, ...locale })
      )
    }

    const conversation = messages.length === 0
      ? Empty(h, { size: "sm", class: "min-h-0 flex-1 justify-start overflow-y-auto" }).children(
        EmptyHeader(h).children(
          EmptyTitle(h).children(labels.emptyTitle),
          EmptyDescription(h).children(labels.emptyBody)
        ),
        props.suggestions.length === 0 ? "" : EmptyContent(h).children(
          Suggestions(h, {
            label: labels.suggestions,
            items: props.suggestions.map((value) => ({ value })),
            onPick: (text) => Message.Picked({ text }),
            disabled: working,
            class: "justify-center"
          })
        )
      )
      : MessageList(h, {
        key: `tutor-${id}`,
        label: labels.conversation,
        jumpLabel: labels.jump,
        keys: messages.map((message) => message.id),
        item: (index) => item(messages[index]!),
        atEnd: model.atEnd,
        jump: model.jump,
        onScrolled: (atEnd) => Message.Scrolled({ atEnd }),
        onJump: Message.Jumped(),
        class: "min-h-0 flex-1"
      })

    const closeButton = h.button
      .class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "shrink-0" }))
      .attrs({ type: "button", "aria-label": labels.close, "data-close": "" })
      .on("click", Message.Closed())
      .children(Icon(h, { icon: X }))

    // The panel's inside, the same beside the content and in the drawer.
    const body = (title: View.Content<typeof Message.Type>) => [
      h.div.class("flex shrink-0 items-center gap-2 border-b px-4 py-2").children(title, closeButton),
      conversation,
      h.div.class("shrink-0 p-3").children(
        ChatComposer(h, {
          key: `tutor-${id}`,
          value: props.draft,
          onInput: (value) => Message.Typed({ value }),
          onSend: Message.Sent(),
          working,
          onStop: Message.Stopped(),
          label: labels.field,
          placeholder: labels.placeholder,
          sendLabel: labels.send,
          stopLabel: labels.stop
        })
      )
    ]

    const heading = h.h2.class("m-0 min-w-0 flex-1 truncate text-sm font-semibold").attr("id", titleId).children(props.title)
    const width = clamp(props.width)

    const panel = side && props.open
      ? h.div
        // Never wider than its container, so a narrow one doesn't clip it.
        .class("relative flex h-full min-h-0 max-w-full border-s bg-background")
        .style({ width: `${width}px` })
        // Escape closes it while focus is inside, as the close button does.
        .onMount(TrackEscape().pipe(Mount.map(() => Message.Closed())))
        .children(
          // The bar on the start edge: drag it, or focus it and use the arrow keys.
          h.div
            .class(cn(
              "absolute inset-y-0 -start-px z-10 w-px cursor-col-resize bg-transparent select-none",
              "hover:bg-ring/60 data-[dragging]:bg-ring",
              "focus-visible:bg-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              "transition-colors duration-(--duration-fast) motion-reduce:transition-none",
              // A 25px area to grab, around the 1px line (WCAG 2.5.8).
              "before:absolute before:inset-y-0 before:-inset-x-3"
            ))
            .attrs({
              role: "separator",
              tabindex: "0",
              "aria-label": labels.resize,
              "aria-orientation": "vertical",
              "aria-controls": panelId,
              "aria-valuenow": String(width),
              "aria-valuemin": String(tutorPanelMinWidth),
              "aria-valuemax": String(tutorPanelMaxWidth),
              "data-resize": "",
              "data-dragging": model.drag === undefined ? undefined : ""
            })
            .style({ touchAction: "none" })
            .on("pointerdown", (point) => (point.button === 0 ? Message.Pressed({ x: point.x }) : undefined), {
              capturePointer: true,
              preventDefault: true
            })
            .on("pointermove", (point) => (model.drag === undefined ? undefined : Message.Moved({ x: point.x })))
            .on("pointerup", () => Message.Released())
            .on("pointercancel", () => Message.Released())
            .on("keydown", ({ key }) => (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key) ? Message.Key({ key }) : undefined), {
              preventDefault: true
            }),
          h.div
            .class("flex min-h-0 min-w-0 flex-1 flex-col")
            .attrs({ id: panelId, role: props.role, "aria-labelledby": titleId })
            .children(...body(heading))
        )
      : ""

    const drawer = side
      ? ""
      : Drawer(h, {
        key: `${id}-drawer`,
        props: { open: props.open },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => Message.Closed(),
          Settled: ({ open }) => Message.Settled({ open }),
          Snapped: () => undefined
        },
        view: (parts) =>
          h.div.children(parts.portal(h.div)?.children(
            DrawerBackdrop(h, parts),
            DrawerViewport(h, parts).children(
              DrawerPopup(h, parts, { class: "h-[85%] max-h-[85%]" }).children(
                DrawerHandle(h),
                h.div
                  .class("flex min-h-0 flex-1 flex-col")
                  .attrs({ id: panelId, role: props.role, "aria-labelledby": titleId })
                  .children(...body(parts.title(heading)))
              )
            )
          ))
      })

    return h.div
      .class(cn(side && props.open ? "flex h-full min-h-0 max-w-full shrink-0" : "contents", props.class))
      .attrs({ "data-tutor-panel": id, "data-layout": side ? "side" : "drawer", "data-open": String(props.open) })
      .children(panel, drawer, ChatAnnouncer(h, { text: model.announced }))
  }
})

/**
 * A chat with a course's tutor in one panel: a header with the title and a
 * close button, the conversation, and a field to ask in. Before the first
 * question it says what the tutor knows and offers `suggestions`. Answers
 * stream in; each `[id]` in an answer that names one of `sources` becomes a
 * citation that previews the passage on hover or focus, and the cited
 * sources are listed under the finished answer. While the tutor answers,
 * the send button becomes Stop.
 *
 * On a screen 1024px wide or more it sits beside the content, as wide as
 * `width` (280 to 560px), with a bar on its start edge to resize it. On a
 * narrower one it is a drawer from the bottom, up to 85% of the height.
 *
 * The app holds `open`, `width` and `draft`, and the run. Opening moves
 * focus to the question field. Bind `tutorPanelShortcut` for Ctrl+J, put
 * `tutorPanelOpenerRef(id)` on the button that opens it, and run
 * `tutorPanelReturnFocus(id)` as you close it. `id` must be unique on the page.
 */
export const TutorPanel = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the panel is mounted with it, and its ids and refs are made from it. */
    readonly id: string
    /** The panel's heading, which names it for a screen reader, such as "Ask about this lesson". */
    readonly title: string
    /** The conversation, from `Run.apply`. Its user and assistant messages are shown. */
    readonly run: Run.Run
    /** The question being written, kept in the app's model. */
    readonly draft: string
    /** Starter questions for the empty state. Picking one sends `onSuggestion` with its text. */
    readonly suggestions?: ReadonlyArray<string> | undefined
    /** The sources answers cite, by the id an answer writes in brackets, such as `[handbook-4]`. Give each a `passage` to preview. */
    readonly sources: Readonly<Record<string, Source>>
    /** Whether the panel shows. Keep it in the model; set it from `onClose` and your own button. */
    readonly open: boolean
    /** The panel's width beside the content, in pixels, from 280 to 560. Keep it in the model, and remember it if you like. */
    readonly width: number
    /** Sent with the new draft on each keystroke. */
    readonly onInput: (value: string) => Msg
    /** Sent when the question is sent. Start the run and clear `draft` when it arrives. */
    readonly onSend: Msg
    /** Sent when Stop is pressed while the tutor answers. */
    readonly onStop: Msg
    /** Sent with a starter question's text when it is picked. Send it as the question. */
    readonly onSuggestion: (text: string) => Msg
    /** Sent with a cited source when its citation, its preview's button or its card is pressed. Open it, such as in a PDF viewer at its page. */
    readonly onOpenSource: (source: Source) => Msg
    /** Sent by the close button; by Escape while focus is in the panel beside the content; and by Escape, a press outside or a swipe in the drawer. Set `open` to false and run `tutorPanelReturnFocus(id)`. */
    readonly onClose: () => Msg
    /** Sent with the new width in pixels as the bar is dragged or moved with a key. It is already within 280 to 560. */
    readonly onResize: (width: number) => Msg
    /** Your own wording, such as a translation. See `TutorPanelLabels`. */
    readonly labels?: Partial<TutorPanelLabels> | undefined
    /** Formats the citations' numbers, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
    readonly locale?: string | undefined
    /** `auto`, the default, sits beside the content on a wide screen and is a drawer on a narrow one. `side` and `drawer` always are. */
    readonly layout?: "auto" | "side" | "drawer" | undefined
    /** `complementary`, the default, makes the panel a landmark. Use `region` when it sits inside another landmark, such as a page's `main`. */
    readonly role?: "complementary" | "region" | undefined
    /** `rtl` when the page reads right to left: the panel is then on the left, and dragging the bar or pressing Right Arrow widens it. `ltr` by default. */
    readonly dir?: "ltr" | "rtl" | undefined
    readonly class?: string | undefined
  }
) =>
  Component(h, {
    key: options.id,
    props: {
      id: options.id,
      title: options.title,
      run: options.run,
      draft: options.draft,
      suggestions: options.suggestions ?? [],
      sources: options.sources,
      open: options.open,
      width: options.width,
      layout: options.layout ?? "auto",
      role: options.role ?? "complementary",
      dir: options.dir ?? "ltr",
      labels: {
        ...tutorPanelLabels,
        ...options.labels,
        message: { ...tutorPanelLabels.message, ...options.labels?.message },
        sources: { ...tutorPanelLabels.sources, ...options.labels?.sources },
        announcement: { ...tutorPanelLabels.announcement, ...options.labels?.announcement }
      },
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Input: ({ value }) => options.onInput(value),
      Sent: () => options.onSend,
      Stopped: () => options.onStop,
      Suggested: ({ text }) => options.onSuggestion(text),
      OpenedSource: ({ source }) => options.onOpenSource(source),
      Closed: () => options.onClose(),
      Resized: ({ width }) => options.onResize(width)
    }
  })
