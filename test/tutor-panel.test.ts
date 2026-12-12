// Tutor panel: the empty state and its suggestions, a streamed answer
// announced once, a citation's preview and onOpenSource, focus on open and
// close, resizing within 280–560px, and the drawer below 1024px.
import { Effect, Layer, Schema } from "effect"
import type { AgUiSchema } from "effect/ai"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Run } from "../src/index.ts"
import type { Source } from "../ui/sources.ts"
import {
  TutorPanel,
  tutorPanelKeyShortcuts,
  tutorPanelOpenerRef,
  tutorPanelReturnFocus,
  tutorPanelShortcut,
  tutorPanelWideQuery
} from "../ui/tutor-panel.ts"

const sources: Readonly<Record<string, Source>> = {
  "1": {
    id: "hygiene",
    title: "Infection control policy",
    url: "/files/infection-control.pdf",
    page: 3,
    passage: "Rub gel into every surface of both hands for 20 to 30 seconds."
  }
}

const answer = "Rub for 20 to 30 seconds [1]. Cover every surface."

const script: ReadonlyArray<AgUiSchema.Event> = [
  { type: "RUN_STARTED", threadId: "t", runId: "r" },
  { type: "TEXT_MESSAGE_START", messageId: "a1", role: "assistant" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "a1", delta: "Rub for 20 to 30 seconds [1]. " },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "a1", delta: "Cover every surface." },
  { type: "TEXT_MESSAGE_END", messageId: "a1" },
  { type: "RUN_FINISHED", threadId: "t", runId: "r" }
]

const Msg = UiSchema.TaggedEnum({
  Toggled: {},
  Typed: { value: Schema.String },
  Sent: {},
  Stopped: {},
  Suggested: { text: Schema.String },
  OpenedSource: { id: Schema.String },
  Closed: {},
  Resized: { width: Schema.Number },
  Streamed: {}
})

const Page = Html.component({
  name: "TutorPanelPage",
  props: Schema.Struct({ open: Schema.Boolean, dir: Schema.Literals(["ltr", "rtl"]) }),
  model: Schema.Struct({
    open: Schema.Boolean,
    width: Schema.Number,
    draft: Schema.String,
    run: Run.Run,
    step: Schema.Number,
    log: Schema.Array(Schema.String)
  }),
  message: Msg
}).make({
  init: ($) => ({ open: $.props.open, width: 320, draft: "", run: Run.initial, step: 0, log: [] }),
  update: {
    Toggled: ($) =>
      $.model.open ? $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("tutor")) : { ...$.model, open: true },
    Typed: ($, { value }) => ({ ...$.model, draft: value }),
    Sent: ($) => ({
      ...$.model,
      draft: "",
      log: [...$.model.log, `sent:${$.model.draft}`],
      run: Run.applyAll([
        { type: "TEXT_MESSAGE_START", messageId: "u1", role: "user" },
        { type: "TEXT_MESSAGE_CONTENT", messageId: "u1", delta: $.model.draft },
        { type: "TEXT_MESSAGE_END", messageId: "u1" }
      ], $.model.run)
    }),
    Stopped: ($) => ({ ...$.model, log: [...$.model.log, "stopped"] }),
    Suggested: ($, { text }) => ({ ...$.model, log: [...$.model.log, `suggested:${text}`] }),
    OpenedSource: ($, { id }) => ({ ...$.model, log: [...$.model.log, `opened:${id}`] }),
    Closed: ($) => $.set({ ...$.model, open: false }).run(tutorPanelReturnFocus("tutor")),
    Resized: ($, { width }) => ({ ...$.model, width }),
    Streamed: ($) => {
      const event = script[$.model.step]
      return event === undefined ? $.model : { ...$.model, run: Run.apply($.model.run, event), step: $.model.step + 1 }
    }
  },
  view: (h, model) =>
    h.div.class("flex").children(
      h.div.children(
        h.button.ref(tutorPanelOpenerRef("tutor")).attrs({ type: "button", "data-opener": "" }).on("click", Msg.Toggled()).children("Tutor"),
        h.button.attrs({ type: "button", "data-stream": "" }).on("click", Msg.Streamed()).children("Next event"),
        h.output.attrs({ "data-log": model.log.join("|"), "data-width": String(model.width) })
      ),
      TutorPanel(h, {
        id: "tutor",
        title: "Ask about this lesson",
        run: model.run,
        draft: model.draft,
        suggestions: ["Why 30 seconds?", "What about gloves?"],
        sources,
        open: model.open,
        width: model.width,
        dir: h.props.dir,
        onInput: (value) => Msg.Typed({ value }),
        onSend: Msg.Sent(),
        onStop: Msg.Stopped(),
        onSuggestion: (text) => Msg.Suggested({ text }),
        onOpenSource: (source) => Msg.OpenedSource({ id: source.id }),
        onClose: () => Msg.Closed(),
        onResize: (width) => Msg.Resized({ width })
      })
    )
})

const play = (
  options: { readonly open: boolean; readonly wide: boolean; readonly dir?: "ltr" | "rtl" },
  steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>
) =>
  Effect.runPromise(
    Effect.gen(function*() {
      const media = yield* TestMediaQueries.TestMediaQueries
      media.set(tutorPanelWideQuery, options.wide)
      const p = yield* HtmlPlay.make(Page, { open: options.open, dir: options.dir ?? "ltr" })
      yield* steps(p)
    }).pipe(
      Effect.scoped,
      Effect.provide(Layer.merge(TestHost.layer(), TestMediaQueries.layer)),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const field = HtmlLocator.role("textbox", { name: "Your question" })
const log = Locator.tag("output")
const announcer = Locator.attr("data-chat-announcer")
const separator = HtmlLocator.role("separator", { name: "Resize the panel" })

describe("TutorPanel", () => {
  test("is a complementary landmark named by its title, with the empty state and suggestions", () =>
    play({ open: true, wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("complementary", { name: "Ask about this lesson" })).toHaveCount(1)
        yield* p.expect(Locator.text("No questions yet")).toHaveCount(1)
        yield* p.expect(Locator.text("I answer from this course's materials.")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("list", { name: "Suggested questions" })).toHaveCount(1)
        yield* p.click(button("Why 30 seconds?"))
        yield* p.expect(log).toHaveAttribute("data-log", "suggested:Why 30 seconds?")
        // The suggestions go with the question, so focus goes to the field.
        yield* p.expect(field).toBeFocused()
        yield* p.expect(field).toHaveAttribute("placeholder", "Ask a question…")
      })
    ))

  test("a streamed answer shows with Stop, then is announced once, without its citation markers", () =>
    play({ open: true, wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.type(field, "How long do I rub?")
        yield* p.click(button("Send"))
        yield* p.expect(log).toHaveAttribute("data-log", "sent:How long do I rub?")
        yield* p.expect(Locator.text("No questions yet")).toHaveCount(0)
        const stream = Locator.attr("data-stream")
        yield* p.click(stream)
        yield* p.click(stream)
        yield* p.click(stream)
        // Streaming: Stop replaces Send, the message is busy, nothing is said yet but that it's working.
        yield* p.expect(button("Stop")).toHaveCount(1)
        yield* p.expect(button("Send")).toHaveCount(0)
        yield* p.expect(Locator.attr("data-message", "a1")).toHaveAttribute("aria-busy", "true")
        yield* p.expect(announcer).toHaveText("Working.")
        yield* p.click(stream)
        yield* p.expect(announcer).toHaveText("Working.")
        yield* p.click(stream)
        yield* p.expect(announcer).toHaveText("Rub for 20 to 30 seconds. Cover every surface.")
        yield* p.click(stream)
        yield* p.expect(button("Send")).toHaveCount(1)
        // Typing changes nothing that is said.
        yield* p.type(field, "Thanks")
        yield* p.expect(announcer).toHaveText("Rub for 20 to 30 seconds. Cover every surface.")
        // The cited source is listed under the finished answer.
        yield* p.expect(Locator.text("Used 1 source")).toHaveCount(1)
      })
    ))

  test("a citation previews its passage, and opening it sends onOpenSource", () =>
    play({ open: true, wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.type(field, "How long?")
        yield* p.click(button("Send"))
        const stream = Locator.attr("data-stream")
        yield* Effect.forEach(script, () => p.click(stream), { discard: true })
        expect(answer).toContain("[1]")
        const marker = HtmlLocator.role("link", { name: "Source 1: Infection control policy" })
        yield* p.focus(marker)
        yield* TestClock.adjust("700 millis")
        yield* p.expect(Locator.tag("blockquote")).toHaveText("Rub gel into every surface of both hands for 20 to 30 seconds.")
        yield* p.expect(Locator.text("Page 3")).toHaveCount(1)
        yield* p.click(button("Open source"))
        yield* p.expect(log).toHaveAttribute("data-log", "sent:How long?|opened:hygiene")
        yield* p.click(marker)
        yield* p.expect(log).toHaveAttribute("data-log", "sent:How long?|opened:hygiene|opened:hygiene")
      })
    ))

  test("opening focuses the field; closing gives focus back to the button that opened it", () =>
    play({ open: false, wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("complementary")).toHaveCount(0)
        yield* p.click(Locator.attr("data-opener"))
        yield* p.expect(field).toBeFocused()
        yield* p.click(button("Close"))
        yield* p.expect(HtmlLocator.role("complementary")).toHaveCount(0)
        yield* p.expect(Locator.attr("data-opener")).toBeFocused()
      })
    ))

  test("the bar resizes by key, and stays within 280 to 560px", () =>
    play({ open: true, wide: true }, (p) =>
      Effect.gen(function*() {
        const width = Locator.attr("data-width")
        yield* p.expect(separator).toHaveAttribute("aria-valuenow", "320")
        yield* p.expect(separator).toHaveAttribute("aria-valuemin", "280")
        yield* p.expect(separator).toHaveAttribute("aria-valuemax", "560")
        yield* p.keydown(separator, "ArrowLeft")
        yield* p.expect(width).toHaveAttribute("data-width", "336")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.expect(width).toHaveAttribute("data-width", "288")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.expect(width).toHaveAttribute("data-width", "280")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.expect(width).toHaveAttribute("data-width", "280")
        yield* p.keydown(separator, "End")
        yield* p.expect(width).toHaveAttribute("data-width", "560")
        yield* p.expect(separator).toHaveAttribute("aria-valuenow", "560")
        yield* p.keydown(separator, "ArrowLeft")
        yield* p.expect(width).toHaveAttribute("data-width", "560")
        yield* p.keydown(separator, "Home")
        yield* p.expect(width).toHaveAttribute("data-width", "280")
      })
    ))

  test("right to left, the panel is at the left: Right Arrow and dragging right widen it", () =>
    play({ open: true, wide: true, dir: "rtl" }, (p) =>
      Effect.gen(function*() {
        const width = Locator.attr("data-width")
        yield* p.keydown(separator, "ArrowRight")
        yield* p.expect(width).toHaveAttribute("data-width", "336")
        yield* p.keydown(separator, "ArrowLeft")
        yield* p.expect(width).toHaveAttribute("data-width", "320")
        const at = (x: number) => ({ x, y: 10, button: 0, pointerType: "mouse" })
        yield* p.fire(separator, "pointerdown", at(300))
        yield* p.fire(separator, "pointermove", at(400))
        yield* p.expect(width).toHaveAttribute("data-width", "420")
      })
    ))

  test("dragging the bar towards the start widens the panel, within the limits", () =>
    play({ open: true, wide: true }, (p) =>
      Effect.gen(function*() {
        const width = Locator.attr("data-width")
        const at = (x: number) => ({ x, y: 10, button: 0, pointerType: "mouse" })
        yield* p.fire(separator, "pointerdown", at(1000))
        yield* p.fire(separator, "pointermove", at(900))
        yield* p.expect(width).toHaveAttribute("data-width", "420")
        yield* p.fire(separator, "pointermove", at(200))
        yield* p.expect(width).toHaveAttribute("data-width", "560")
        yield* p.fire(separator, "pointermove", at(1400))
        yield* p.expect(width).toHaveAttribute("data-width", "280")
        yield* p.fire(separator, "pointerup", at(1400))
        yield* p.fire(separator, "pointermove", at(900))
        yield* p.expectIgnored()
        yield* p.expect(width).toHaveAttribute("data-width", "280")
      })
    ))

  test("below 1024px it is a drawer from the bottom, a dialog named by the title", () =>
    play({ open: false, wide: false }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-tutor-panel", "tutor")).toHaveAttribute("data-layout", "drawer")
        yield* p.expect(separator).toHaveCount(0)
        yield* p.click(Locator.attr("data-opener"))
        yield* p.expect(HtmlLocator.role("dialog", { name: "Ask about this lesson" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-swipe-direction", "down")).toHaveCount(1)
        yield* p.expect(field).toBeFocused()
        yield* p.click(button("Close"))
        yield* p.expect(Locator.attr("data-tutor-panel", "tutor")).toHaveAttribute("data-open", "false")
      })
    ))

  test("the shortcut is Ctrl or Cmd with J, while typing and in the drawer", () => {
    expect(tutorPanelShortcut("toggle")).toEqual({ key: "j", mod: true, whileTyping: true, whileModal: true, message: "toggle" })
    expect(tutorPanelKeyShortcuts).toBe("Control+J Meta+J")
  })
})
