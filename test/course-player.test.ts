// Course player: the wide and narrow layouts, the outline folding and as a
// drawer, focus moving to the lesson's heading on a lesson change, the
// completion button in each state, and the tutor's button.
import { Effect, Layer, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Run } from "../src/index.ts"
import type { OutlineSection } from "../ui/course-outline.ts"
import { CoursePlayer } from "../ui/course-player.ts"
import { tutorPanelWideQuery } from "../ui/tutor-panel.ts"

const sections: ReadonlyArray<OutlineSection> = [
  {
    id: "s1",
    title: "Before you start",
    lessons: [
      { id: "l1", title: "Why hands matter", kind: "lesson", state: "done" },
      { id: "l2", title: "The five moments", kind: "video", state: "in-progress" },
      { id: "l3", title: "Check yourself", kind: "quiz", state: "not-started" }
    ]
  }
]

const lessons = sections.flatMap((section) => section.lessons)

const Msg = UiSchema.TaggedEnum({
  Went: { lesson: Schema.String },
  ToggledSection: { id: Schema.String },
  ToggledTutor: {},
  ClosedTutor: {},
  MarkedDone: {},
  TookQuiz: {},
  Exited: {},
  Ignored: {}
})

const Page = Html.component({
  name: "CoursePlayerPage",
  props: Schema.Struct({
    completion: Schema.Literals(["mark-done", "quiz", "done"]),
    canComplete: Schema.Boolean,
    exit: Schema.Boolean
  }),
  model: Schema.Struct({ lesson: Schema.String, tutorOpen: Schema.Boolean, done: Schema.Boolean, log: Schema.Array(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ lesson: "l2", tutorOpen: false, done: false, log: [] }),
  update: {
    Went: ($, { lesson }) => ({ ...$.model, lesson }),
    ToggledSection: ($) => $.model,
    ToggledTutor: ($) => ({ ...$.model, tutorOpen: !$.model.tutorOpen }),
    ClosedTutor: ($) => ({ ...$.model, tutorOpen: false }),
    MarkedDone: ($) => ({ ...$.model, done: true, log: [...$.model.log, "done"] }),
    TookQuiz: ($) => ({ ...$.model, log: [...$.model.log, "quiz"] }),
    Exited: ($) => ({ ...$.model, log: [...$.model.log, "exit"] }),
    Ignored: ($) => $.model
  },
  view: (h, model) => {
    const index = lessons.findIndex((lesson) => lesson.id === model.lesson)
    const current = lessons[index]!
    const before = lessons[index - 1]
    const after = lessons[index + 1]
    return h.div.children(
      h.output.attr("data-log", model.log.join("|")),
      CoursePlayer(h, {
        id: "player",
        lesson: { id: current.id, title: current.title, content: h.p.children("The lesson's text.") },
        outline: {
          title: "Hand hygiene",
          sections,
          current: current.id,
          open: ["s1"],
          onToggle: (id) => Msg.ToggledSection({ id }),
          onSelect: (lesson) => Msg.Went({ lesson })
        },
        tutor: {
          id: "tutor",
          title: "Ask about this lesson",
          run: Run.initial,
          draft: "",
          sources: {},
          open: model.tutorOpen,
          width: 320,
          onInput: () => Msg.Ignored(),
          onSend: Msg.Ignored(),
          onStop: Msg.Ignored(),
          onSuggestion: () => Msg.Ignored(),
          onOpenSource: () => Msg.Ignored(),
          onClose: () => Msg.ClosedTutor(),
          onResize: () => Msg.Ignored()
        },
        onToggleTutor: Msg.ToggledTutor(),
        ...(before === undefined ? {} : { previous: { title: before.title, onPress: Msg.Went({ lesson: before.id }) } }),
        ...(after === undefined ? {} : { next: { title: after.title, onPress: Msg.Went({ lesson: after.id }) } }),
        completion: model.done ? "done" : h.props.completion,
        canComplete: h.props.canComplete,
        onMarkDone: Msg.MarkedDone(),
        onTakeQuiz: Msg.TookQuiz(),
        ...(h.props.exit ? { onExit: Msg.Exited() } : {})
      })
    )
  }
})

const play = (
  options: { readonly wide: boolean; readonly completion?: "mark-done" | "quiz" | "done"; readonly canComplete?: boolean; readonly exit?: boolean },
  steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>
) =>
  Effect.runPromise(
    Effect.gen(function*() {
      const media = yield* TestMediaQueries.TestMediaQueries
      media.set(tutorPanelWideQuery, options.wide)
      const p = yield* HtmlPlay.make(Page, { completion: options.completion ?? "mark-done", canComplete: options.canComplete ?? true, exit: options.exit ?? true })
      yield* steps(p)
    }).pipe(
      Effect.scoped,
      Effect.provide(Layer.merge(TestHost.layer(), TestMediaQueries.layer)),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const player = Locator.attr("data-course-player", "player")
const heading = Locator.attr("data-lesson-heading")
const outlineToggle = Locator.attr("data-outline-toggle")
const log = Locator.tag("output")
// A lesson in the outline, by its id.
const inOutline = (lesson: string) => Locator.inside(Locator.attr("data-lesson", lesson), HtmlLocator.role("button"))

describe("CoursePlayer", () => {
  test("wide: the outline column, the lesson in main named by its h1, and the tutor beside it", () =>
    play({ wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(player).toHaveAttribute("data-layout", "wide")
        yield* p.expect(Locator.attr("data-outline-column")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("navigation", { name: "Hand hygiene" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("main", { name: "The five moments" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { level: 1, name: "The five moments" })).toHaveCount(1)
        yield* p.expect(outlineToggle).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(outlineToggle).toHaveAttribute("aria-controls", "player-outline")
        // The toggle folds the column away, and brings it back.
        yield* p.click(outlineToggle)
        yield* p.expect(Locator.attr("data-outline-column")).toHaveCount(0)
        yield* p.expect(outlineToggle).toHaveAttribute("aria-expanded", "false")
        yield* p.click(outlineToggle)
        yield* p.expect(Locator.attr("data-outline-column")).toHaveCount(1)
        // The tutor sits beside the lesson as a landmark, outside main.
        yield* p.click(Locator.attr("data-tutor-toggle"))
        yield* p.expect(Locator.attr("data-tutor-panel", "tutor")).toHaveAttribute("data-layout", "side")
        yield* p.expect(HtmlLocator.role("complementary", { name: "Ask about this lesson" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-tutor-toggle")).toHaveAttribute("aria-expanded", "true")
        // Closing the tutor from its own button gives focus back to the top bar's.
        yield* p.click(button("Close"))
        yield* p.expect(Locator.attr("data-tutor-toggle")).toBeFocused()
      })
    ))

  test("narrow: the outline and the tutor are drawers opened from the top bar", () =>
    play({ wide: false }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(player).toHaveAttribute("data-layout", "narrow")
        yield* p.expect(Locator.attr("data-outline-column")).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("navigation")).toHaveCount(0)
        yield* p.expect(outlineToggle).toHaveAttribute("aria-haspopup", "dialog")
        yield* p.click(outlineToggle)
        yield* p.expect(HtmlLocator.role("dialog", { name: "Course outline" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-swipe-direction", "left")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("navigation", { name: "Hand hygiene" })).toHaveCount(1)
        yield* p.click(button("Close"))
        yield* p.expect(HtmlLocator.role("navigation")).toHaveCount(0)
        yield* p.click(Locator.attr("data-tutor-toggle"))
        yield* p.expect(Locator.attr("data-tutor-panel", "tutor")).toHaveAttribute("data-layout", "drawer")
        yield* p.expect(HtmlLocator.role("dialog", { name: "Ask about this lesson" })).toHaveCount(1)
      })
    ))

  test("moving to another lesson moves focus to its heading", () =>
    play({ wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.click(button(/^Next/))
        yield* p.expect(heading).toHaveText("Check yourself")
        yield* p.expect(heading).toBeFocused()
        yield* p.click(button(/^Previous/))
        yield* p.expect(heading).toHaveText("The five moments")
        yield* p.expect(heading).toBeFocused()
        // From the outline too.
        yield* p.click(inOutline("l1"))
        yield* p.expect(heading).toHaveText("Why hands matter")
        yield* p.expect(heading).toBeFocused()
        // The first lesson has no Previous.
        yield* p.expect(Locator.attr("data-neighbour", "previous")).toHaveCount(0)
      })
    ))

  test("a lesson picked in the outline drawer closes it and focuses the heading", () =>
    play({ wide: false }, (p) =>
      Effect.gen(function*() {
        yield* p.click(outlineToggle)
        yield* p.click(inOutline("l1"))
        yield* p.expect(HtmlLocator.role("dialog", { name: "Course outline" })).toHaveCount(0)
        yield* p.expect(heading).toHaveText("Why hands matter")
        yield* p.expect(heading).toBeFocused()
      })
    ))

  test("the completion button: Mark as done", () =>
    play({ wide: true, completion: "mark-done" }, (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Mark as done"))
        yield* p.expect(log).toHaveAttribute("data-log", "done")
        // "Done" takes the button's place, and focus with it, so it isn't lost to the page.
        yield* p.expect(Locator.attr("data-completion", "done")).toBeFocused()
      })
    ))

  test("the completion button: Take the quiz", () =>
    play({ wide: true, completion: "quiz" }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Mark as done")).toHaveCount(0)
        yield* p.click(button("Take the quiz"))
        yield* p.expect(log).toHaveAttribute("data-log", "quiz")
      })
    ))

  test("the completion button: Done shows a tick and words, and no button", () =>
    play({ wide: true, completion: "done" }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-completion", "done")).toHaveText("Done")
        yield* p.expect(button("Mark as done")).toHaveCount(0)
        yield* p.expect(button("Take the quiz")).toHaveCount(0)
      })
    ))

  test("blocked completion stays focusable and sends nothing; Next still works", () =>
    play({ wide: true, completion: "mark-done", canComplete: false }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Mark as done")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(button("Mark as done"))
        yield* p.expectIgnored()
        yield* p.expect(log).toHaveAttribute("data-log", "")
        yield* p.click(button(/^Next/))
        yield* p.expect(heading).toHaveText("Check yourself")
      })
    ))

  test("Exit course sends onExit", () =>
    play({ wide: true }, (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Exit course"))
        yield* p.expect(log).toHaveAttribute("data-log", "exit")
      })
    ))

  test("with neither onExit nor exitHref, there is no Exit course button", () =>
    play({ wide: true, exit: false }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-exit")).toHaveCount(0)
        yield* p.expect(button("Exit course")).toHaveCount(0)
      })
    ))
})
