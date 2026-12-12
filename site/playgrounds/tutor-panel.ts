import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Run } from "fibre-ui"
import { buttonVariants } from "#ui/button"
import type { Source } from "#ui/sources"
import { TutorPanel, tutorPanelOpenerRef, tutorPanelReturnFocus } from "#ui/tutor-panel"
import { playground } from "../playground.ts"

const layouts = ["auto", "side", "drawer"] as const
const states = ["empty", "answering", "answered"] as const

const sources: Readonly<Record<string, Source>> = {
  "1": {
    id: "sepsis",
    title: "Sepsis screening guide",
    url: "#sepsis",
    page: 2,
    passage: "Screen for sepsis in any adult with a suspected infection whose early warning score is 5 or more."
  }
}

const question = (text: string): ReadonlyArray<Parameters<typeof Run.apply>[1]> => [
  { type: "TEXT_MESSAGE_START", messageId: "u1", role: "user" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "u1", delta: text },
  { type: "TEXT_MESSAGE_END", messageId: "u1" },
  { type: "RUN_STARTED", threadId: "playground", runId: "r1" },
  { type: "TEXT_MESSAGE_START", messageId: "a1", role: "assistant" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "a1", delta: "Screen any adult with a suspected infection and an early warning score of 5 or more [1]." }
]

// The run in each state: nothing asked, an answer still streaming, and a finished one.
const runs: Record<(typeof states)[number], Run.Run> = {
  empty: Run.initial,
  answering: Run.applyAll(question("When should I screen for sepsis?")),
  answered: Run.applyAll([
    ...question("When should I screen for sepsis?"),
    { type: "TEXT_MESSAGE_END", messageId: "a1" },
    { type: "RUN_FINISHED", threadId: "playground", runId: "r1" }
  ])
}

const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Typed: { value: Schema.String },
  Resized: { width: Schema.Number },
  Ignored: {}
})

// Open, width and draft live here. Opening the drawer moves focus into it. Sending does nothing: the examples run a mock tutor.
const Preview = Html.component({
  name: "PlaygroundTutorPanelPreview",
  props: Schema.Struct({ layout: Schema.Literals(layouts), state: Schema.Literals(states), suggestions: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean, width: Schema.Number, draft: Schema.String }),
  message: Message
}).make({
  // A drawer starts closed, so it doesn't cover the page as it loads.
  init: ($) => ({ open: $.props.layout === "side", width: 280, draft: "" }),
  update: {
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("tutor-playground")),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Resized: ($, { width }) => ({ ...$.model, width }),
    Ignored: ($) => $.model
  },
  view: (h, model) =>
    h.div.class("flex h-[30rem] w-full overflow-hidden rounded-lg border bg-card").children(
      h.div.class("grid min-w-0 flex-1 content-start gap-3 p-4 text-[14px] break-words").children(
        h.p.class("m-0 text-muted-foreground").children("The lesson goes here."),
        model.open
          ? ""
          : h.button
            .ref(tutorPanelOpenerRef("tutor-playground"))
            .class(buttonVariants({ variant: "outline", size: "sm", class: "justify-self-start" }))
            .attrs({ type: "button" })
            .on("click", Message.Opened())
            .children("Open the tutor")
      ),
      TutorPanel(h, {
        id: "tutor-playground",
        title: "Ask the tutor",
        layout: h.props.layout,
        role: "region",
        run: runs[h.props.state],
        draft: model.draft,
        suggestions: h.props.suggestions ? ["When should I screen for sepsis?", "What is a red flag?"] : [],
        sources,
        open: model.open,
        width: model.width,
        onInput: (value) => Message.Typed({ value }),
        onSend: Message.Ignored(),
        onStop: Message.Ignored(),
        onSuggestion: () => Message.Ignored(),
        onOpenSource: () => Message.Ignored(),
        onClose: () => Message.Closed(),
        onResize: (width) => Message.Resized({ width })
      })
    )
})

export default playground({
  name: "tutor-panel",
  controls: [
    { kind: "choice", name: "layout", label: "Layout", options: layouts, initial: "side" },
    { kind: "choice", name: "state", label: "Conversation", options: states, initial: "empty" },
    { kind: "toggle", name: "suggestions", label: "Suggestions", initial: true }
  ],
  render: (h, values) =>
    // A new layout starts afresh, so a drawer chosen while the panel is open
    // doesn't cover the page.
    Preview(h, {
      key: `tutor-panel-playground-preview-${values.text("layout")}`,
      props: {
        layout: layouts.find((each) => each === values.text("layout")) ?? "side",
        state: states.find((each) => each === values.text("state")) ?? "empty",
        suggestions: values.on("suggestions")
      }
    }),
  code: (values) => `TutorPanel(h, {
  id: "tutor",
  title: "Ask the tutor",${values.text("layout") === "auto" ? "" : `\n  layout: "${values.text("layout")}",`}
  run: model.run,
  draft: model.draft,${values.on("suggestions") ? `\n  suggestions: ["When should I screen for sepsis?", "What is a red flag?"],` : ""}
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
})`
})
