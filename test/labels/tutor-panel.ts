import { Run } from "../../src/index.ts"
import { TutorPanel, tutorPanelLabels } from "../../ui/tutor-panel.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const sources = { "1": { id: "a", title: "Dolor", url: "/dolor.pdf", page: 2, passage: "Sit amet." } }

// A question and a finished answer that cites the source.
const run = Run.applyAll([
  { type: "TEXT_MESSAGE_START", messageId: "u", role: "user" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "u", delta: "Lorem?" },
  { type: "TEXT_MESSAGE_END", messageId: "u" },
  { type: "TEXT_MESSAGE_START", messageId: "a", role: "assistant" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "a", delta: "Ipsum [1]." },
  { type: "TEXT_MESSAGE_END", messageId: "a" }
])

const common = {
  title: "Lorem",
  draft: "",
  sources,
  open: true,
  width: 320,
  layout: "side",
  role: "region",
  onInput: () => noop,
  onSend: noop,
  onStop: noop,
  onSuggestion: () => noop,
  onOpenSource: () => noop,
  onClose: () => noop,
  onResize: () => noop
} as const

export default {
  component: "tutor-panel",
  english: tutorPanelLabels,
  view: (h, labels) =>
    h.div.children(
      // Empty, with suggestions.
      TutorPanel(h, { ...common, id: "empty", run: Run.initial, suggestions: ["Amet?"], labels }),
      // An answer with a citation and its sources.
      TutorPanel(h, { ...common, id: "answered", run, labels }),
      // Working: Stop in place of Send.
      TutorPanel(h, { ...common, id: "working", run: { ...run, status: "working" }, labels })
    )
} satisfies LabelFixture
