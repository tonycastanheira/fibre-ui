import { Effect, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Run } from "fibre-ui"
import { buttonVariants } from "#ui/button"
import type { Source } from "#ui/sources"
import {
  TutorPanel,
  tutorPanelKeyShortcuts,
  tutorPanelOpenerRef,
  tutorPanelReturnFocus,
  tutorPanelShortcut
} from "#ui/tutor-panel"

export const meta = {
  title: "Beside a lesson",
  about:
    "Open the tutor and focus goes to its question field. A mock tutor streams its answer a word at a time, with citations that preview the passage they rest on. Press Ctrl+J (⌘+J on a Mac) to close and open it, and drag its edge to resize it. On a narrow screen it is a drawer from the bottom."
}

// The course's documents, by the id an answer cites them with.
const sources: Readonly<Record<string, Source>> = {
  "1": {
    id: "policy",
    title: "Infection control policy",
    url: "#policy",
    page: 3,
    passage: "Rub the gel into every surface of both hands, including the thumbs and fingertips, for 20 to 30 seconds."
  },
  "2": {
    id: "who",
    title: "Hand hygiene in practice",
    url: "#hand-hygiene",
    page: 12,
    passage: "Gloves do not replace hand hygiene. Clean your hands before putting gloves on and after taking them off."
  }
}

const reply =
  "Rub the gel in for 20 to 30 seconds, until your hands are dry [1]. Gloves don't change that: clean your hands before you put them on and after you take them off [2]."

// The tutor's run, as the AG-UI events a server would send.
const script = (turn: number): ReadonlyArray<AgUiSchema.Event> => [
  { type: "RUN_STARTED", threadId: "lesson", runId: `r${turn}` },
  { type: "TEXT_MESSAGE_START", messageId: `a${turn}`, role: "assistant" },
  ...reply.split(/(?<= )/).map((delta): AgUiSchema.Event => ({ type: "TEXT_MESSAGE_CONTENT", messageId: `a${turn}`, delta })),
  { type: "TEXT_MESSAGE_END", messageId: `a${turn}` },
  { type: "RUN_FINISHED", threadId: "lesson", runId: `r${turn}` }
]

const Message = UiSchema.TaggedEnum({
  Toggled: {},
  Closed: {},
  Typed: { value: Schema.String },
  Sent: {},
  Asked: { text: Schema.String },
  Stopped: {},
  Streamed: { epoch: Schema.Number, index: Schema.Number },
  OpenedSource: { title: Schema.String },
  Resized: { width: Schema.Number }
})

// Waits a little, then hands the next event to `update`.
const Next = Command.make("example/TutorNext", { args: { epoch: Schema.Number, index: Schema.Number } }, ({ epoch, index }) =>
  Effect.sleep(index === 0 ? "800 millis" : "40 millis").pipe(Effect.as(Message.Streamed({ epoch, index }))))

const Model = Schema.Struct({
  open: Schema.Boolean,
  width: Schema.Number,
  draft: Schema.String,
  run: Run.Run,
  turn: Schema.Number,
  // Each question gets a new epoch, so Stop drops the events still on their way.
  epoch: Schema.Number,
  opened: Schema.optionalKey(Schema.String)
})

type Model = typeof Model.Type

// Adds the question and starts the mock tutor, unless it is already answering.
const ask = (model: Model, question: string) => {
  const text = question.trim()
  if (text === "" || model.run.status === "working") return undefined
  const turn = model.turn + 1
  const run = Run.applyAll([
    { type: "TEXT_MESSAGE_START", messageId: `u${turn}`, role: "user" },
    { type: "TEXT_MESSAGE_CONTENT", messageId: `u${turn}`, delta: text },
    { type: "TEXT_MESSAGE_END", messageId: `u${turn}` }
  ], model.run)
  return { ...model, run, draft: "", turn, epoch: model.epoch + 1 }
}

const Demo = Html.component({ name: "ExampleTutorPanelLesson", model: Model, message: Message }).make({
  // Closed to start, so on a narrow screen the drawer doesn't cover the page as it loads.
  init: () => ({ open: false, width: 340, draft: "", run: Run.initial, turn: 0, epoch: 0 }),
  subscriptions: () => [HtmlSubscription.shortcuts([tutorPanelShortcut(Message.Toggled())])],
  update: {
    Toggled: ($) =>
      $.model.open ? $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("lesson-tutor")) : { ...$.model, open: true },
    Closed: ($) => $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("lesson-tutor")),
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => {
      const next = ask($.model, $.model.draft)
      return next === undefined ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    Asked: ($, { text }) => {
      const next = ask($.model, text)
      return next === undefined ? $.model : $.set(next).run(Next.make({ epoch: next.epoch, index: 0 }))
    },
    Stopped: ($) => ({
      ...$.model,
      epoch: $.model.epoch + 1,
      run: Run.apply($.model.run, { type: "RUN_FINISHED", threadId: "lesson", runId: "stop", outcome: { type: "cancelled" } })
    }),
    Streamed: ($, { epoch, index }) => {
      const event = script($.model.turn)[index]
      if (epoch !== $.model.epoch || event === undefined) return $.model
      const next = { ...$.model, run: Run.apply($.model.run, event) }
      return $.set(next).run(Next.make({ epoch, index: index + 1 }))
    },
    // A real app opens the document at its page, such as in `pdf-viewer`.
    OpenedSource: ($, { title }) => ({ ...$.model, opened: title }),
    Resized: ($, { width }) => ({ ...$.model, width })
  },
  view: (h, model) =>
    h.div.class("flex h-[34rem] w-full overflow-hidden rounded-lg border bg-card").children(
      h.article.class("grid min-w-0 flex-1 content-start gap-3 overflow-y-auto p-6 text-[14px]").children(
        h.div.class("flex items-center justify-between gap-3").children(
          h.h3.class("m-0 text-base font-semibold").children("Hand hygiene"),
          h.button
            .ref(tutorPanelOpenerRef("lesson-tutor"))
            .class(buttonVariants({ variant: "outline", size: "sm" }))
            .attrs({ type: "button", "aria-expanded": model.open ? "true" : "false", "aria-keyshortcuts": tutorPanelKeyShortcuts })
            .on("click", Message.Toggled())
            .children(model.open ? "Hide tutor" : "Ask the tutor")
        ),
        h.p.class("m-0 leading-relaxed").children(
          "Clean hands are the simplest way to stop infections spreading on the ward. This lesson covers when to use gel, when to use soap and water, and how long each takes."
        ),
        h.p.class("m-0 leading-relaxed").children(
          "Gel works on hands that look clean. Use soap and water when they are visibly dirty, and after caring for someone with diarrhoea."
        ),
        model.opened === undefined
          ? ""
          : h.p.class("m-0 text-muted-foreground").attr("role", "status").children(`Opened "${model.opened}".`)
      ),
      TutorPanel(h, {
        id: "lesson-tutor",
        title: "Ask about this lesson",
        role: "region",
        run: model.run,
        draft: model.draft,
        suggestions: ["How long should I rub the gel in?", "Do gloves replace hand washing?"],
        sources,
        open: model.open,
        width: model.width,
        onInput: (value) => Message.Typed({ value }),
        onSend: Message.Sent(),
        onStop: Message.Stopped(),
        onSuggestion: (text) => Message.Asked({ text }),
        onOpenSource: (source) => Message.OpenedSource({ title: source.title }),
        onClose: () => Message.Closed(),
        onResize: (width) => Message.Resized({ width })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tutor-panel-lesson" })
