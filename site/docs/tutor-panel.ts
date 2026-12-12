import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Beside a lesson, so a learner can ask about it and get answers drawn from the course's own documents.",
    "Any reading screen with a helper that answers from a known set of sources and cites them.",
    "A screen that needs the whole chat in one call: header, empty state, conversation, citations and the question field."
  ],
  whenNotToUse: [
    { text: "A full-page assistant with tools, plans and approvals.", instead: "message-list" },
    { text: "A panel of settings or filters beside the content.", instead: "drawer" },
    { text: "Two panes of the app's own content, resized against each other.", instead: "resizable-panels" }
  ],
  usage: `
import { HtmlSubscription } from "effect/ui/html"
import { TutorPanel, tutorPanelOpenerRef, tutorPanelReturnFocus, tutorPanelShortcut } from "#ui/tutor-panel"

// In the model: tutorOpen, tutorWidth (remember it if you like), draft and run (from Run.apply).
// Subscriptions, for Ctrl+J or ⌘+J:
subscriptions: () => [HtmlSubscription.shortcuts([tutorPanelShortcut(Msg.ToggledTutor())])]

// In the update, closing gives focus back to the button that opened it:
ClosedTutor: ($) => $.set({ ...$.model, tutorOpen: false }).run(tutorPanelReturnFocus("tutor"))

// In the view, beside the lesson in a row that fills the screen's height:
h.div.class("flex h-dvh").children(
  h.main.class("min-w-0 flex-1 overflow-y-auto").children(
    h.button.ref(tutorPanelOpenerRef("tutor")).on("click", Msg.ToggledTutor()).children("Ask the tutor"),
    lesson
  ),
  TutorPanel(h, {
    id: "tutor",
    title: "Ask about this lesson",
    run: model.run,
    draft: model.draft,
    suggestions: ["How long should I rub the gel in?"],
    sources: model.sources,
    open: model.tutorOpen,
    width: model.tutorWidth,
    onInput: (value) => Msg.Typed({ value }),
    onSend: Msg.Sent(),
    onStop: Msg.Stopped(),
    onSuggestion: (text) => Msg.Asked({ text }),
    onOpenSource: (source) => Msg.OpenedSource({ source }),
    onClose: () => Msg.ClosedTutor(),
    onResize: (width) => Msg.ResizedTutor({ width })
  })
)`,
  keyboard: [
    { keys: ["Ctrl+J", "⌘+J"], action: "Opens and closes the panel, once the app binds `tutorPanelShortcut`. It works while typing." },
    { keys: ["Enter"], action: "Sends the question from the field. Shift+Enter starts a new line." },
    { keys: ["Tab"], action: "Moves through the resize bar, the close button, the conversation, citations and the field." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "On the resize bar: makes the panel 16px wider or narrower, within 280 to 560px." },
    { keys: ["Home", "End"], action: "On the resize bar: makes the panel its narrowest or its widest." },
    { keys: ["Escape"], action: "Closes a citation's open preview first. Otherwise it closes the panel: the drawer on a narrow screen, and the panel beside the content while focus is inside it." }
  ],
  accessibility: [
    "Beside the content the panel is a `complementary` landmark named by its title, so a screen reader can jump to it. Pass `role: \"region\"` when it sits inside another landmark, such as a page's `main`. It isn't modal: Tab moves out of it, and Escape closes it only while focus is inside it, through `onClose`, so the page keeps Escape for itself.",
    "On a narrow screen it is a modal drawer: a dialog named by the title, with the page behind it inert. Escape, a press outside and a swipe down close it, and focus goes back where it was.",
    "Opening the panel moves focus to the question field. The panel can't reach the app's own button, so run `tutorPanelReturnFocus(id)` as you close it, and focus goes back to the button with `tutorPanelOpenerRef(id)`.",
    "Each finished answer is said once through a polite live region, without its citation markers. The conversation is a log that a screen reader can browse, but it doesn't read the answer word by word as it streams. Starting, stopping and failing are said too.",
    "Each citation is a link named by its number and title, such as \"Source 1: Infection control policy\", and described by the passage it cites. Focus or a resting pointer opens the preview, with \"Open source\".",
    "The resize bar is a `separator` with its width as its value, from 280 to 560. Its grab area is 25px wide around the 1px line.",
    "While the tutor answers, the send button becomes Stop and the starter questions are disabled. The field still takes typing, so the next question can be ready.",
    "Put `tutorPanelKeyShortcuts` in the opening button's `aria-keyshortcuts`, so a screen reader says the shortcut."
  ],
  motion: "The drawer slides up from the bottom, and the resize bar's colour fades on hover and focus. With `prefers-reduced-motion: reduce` the drawer appears without sliding and the colour changes at once. The caret at the end of a streaming answer stops pulsing.",
  responsive: "From 1024px wide it sits beside the content, as wide as `width`, from 280 to 560px, and as tall as the row it is in. Below that it is a drawer from the bottom, up to 85% of the screen's height, that a finger can swipe away. Pass `layout: \"side\"` or `\"drawer\"` to fix one. Buttons are at least 24px for touch, and long Portuguese labels wrap.",
  aiNotes: [
    "The panel holds no conversation: the app keeps `run` from `Run.apply`, `draft`, `open` and `width`, and sets them from the messages it sends.",
    "An answer cites a source by writing its key from `sources` in brackets, such as `[1]`. Give each source a `passage` to preview, and a `page` if it is in a document. Markers that match no source stay as text.",
    "Clear `draft` when `onSend` arrives, and send the starter question's text as a question when `onSuggestion` does.",
    "Run `tutorPanelReturnFocus(id)` in every update that closes the panel: from `onClose`, and from your own toggle or Ctrl+J.",
    "Bind `tutorPanelShortcut` once, on the page that holds the panel. Two panels on one page must not both bind it.",
    "Give the panel's row a height, such as `h-dvh`, so the conversation scrolls inside it rather than the page growing.",
    "Pass `labels` and `locale` together for another language. `labels.message`, `labels.sources` and `labels.announcement` pass through to the messages, the citations and what a screen reader hears."
  ],
  related: ["message-list", "chat-composer", "sources", "drawer", "resizable-panels"]
} satisfies Doc
