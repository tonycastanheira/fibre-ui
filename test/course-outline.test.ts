// The outline. Mounts don't run on TestHost, so the scroll to the current
// lesson is checked by the mount the outline asks for, with its lesson.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { CourseOutline, courseOutlineLabels, CourseOutlineParts, type OutlineSection } from "../ui/course-outline.ts"

const { ScrollToCurrent } = CourseOutlineParts

const sections: ReadonlyArray<OutlineSection> = [
  {
    id: "basics",
    title: "Triage basics",
    lessons: [
      { id: "welcome", title: "Welcome", kind: "video", state: "done", minutes: 4 },
      { id: "scales", title: "Acuity scales", kind: "lesson", state: "in-progress", minutes: 12 },
      { id: "check", title: "Check your understanding", kind: "quiz", state: "not-started", minutes: 1.5 }
    ]
  },
  {
    id: "practice",
    title: "In practice",
    lessons: [
      { id: "handover", title: "Safe handover", kind: "lesson", state: "locked", minutes: 8, lockedReason: "Pass the quiz in section 1 first" },
      { id: "final", title: "Final quiz", kind: "quiz", state: "locked" }
    ]
  }
]

const Msg = UiSchema.TaggedEnum({ Toggled: { id: Schema.String }, Selected: { id: Schema.String } })

const Page = Html.component({
  name: "CourseOutlinePage",
  props: Schema.Struct({ locale: Schema.optional(Schema.String), links: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Array(Schema.String), current: Schema.String }),
  message: Msg
}).make({
  init: () => ({ open: ["basics", "practice"], current: "scales" }),
  update: {
    Toggled: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    Selected: ($, { id }) => ({ ...$.model, current: id })
  },
  view: (h, model) =>
    h.main.children(
      CourseOutline(h, {
        id: "outline",
        title: "Emergency triage",
        sections,
        current: model.current,
        open: model.open,
        onToggle: (id) => Msg.Toggled({ id }),
        ...(h.props.links ? { href: (id: string) => `/lessons/${id}` } : { onSelect: (id: string) => Msg.Selected({ id }) }),
        locale: h.props.locale
      })
    )
})

type Props = { readonly locale?: string; readonly links: boolean }

const mount = (props: Props) => HtmlPlay.make(Page, props)

const play = (
  steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>,
  props: Props = { links: true }
) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const lesson = (id: string) => Locator.attr("data-lesson", id)
const state = (id: string) => Locator.inside(lesson(id), Locator.attr("data-lesson-state"))
const attrsOf = (node: TestHost.TestNode): Record<string, string> => (node._tag === "Element" ? node.attrs : {})
const contains = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))

describe("CourseOutline", () => {
  test("is a nav named after the course, with the lessons done and a bar", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("navigation", { name: "Emergency triage" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Emergency triage" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("progressbar", { name: "1 of 5 lessons done" })).toHaveAttribute("aria-valuenow", "20")
      })
    ))

  test("each section is a heading with a toggle button and its count", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("heading", { name: /Triage basics/ })).toHaveCount(1)
        const toggle = HtmlLocator.role("button", { name: /Triage basics/ })
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(toggle).toHaveText(contains("1/3"))
        // Named in full, with no space before the comma.
        yield* p.expect(HtmlLocator.role("button", { name: "Triage basics, 1 of 3 lessons done" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: /In practice/ })).toHaveText(contains("0/2"))
      })
    ))

  test("every state shows an icon and its words", () =>
    play((p) =>
      Effect.gen(function*() {
        const words = { welcome: "Done", scales: "In progress", check: "Not started", handover: "Locked", final: "Locked" }
        yield* Effect.forEach(Object.entries(words), ([id, word]) =>
          Effect.gen(function*() {
            yield* p.expect(state(id)).toHaveText(word)
            yield* p.expect(Locator.inside(state(id), Locator.tag("svg"))).toHaveCount(1)
          }))
        // Each kind's icon has a name.
        yield* p.expect(HtmlLocator.role("img", { name: "Video" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("img", { name: "Quiz" })).toHaveCount(2)
        yield* p.expect(HtmlLocator.role("img", { name: "Lesson" })).toHaveCount(2)
      })
    ))

  test("the current lesson has aria-current and is scrolled to", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("aria-current", "page")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("link", { name: /Acuity scales/ })).toHaveAttribute("aria-current", "page")
        yield* p.expectMount(ScrollToCurrent({ current: "scales" }))
      })
    ))

  test("selecting a lesson with onSelect moves the current lesson and the scroll", () =>
    play(
      (p) =>
        Effect.gen(function*() {
          yield* p.click(HtmlLocator.role("button", { name: /Welcome/ }))
          yield* p.expect(HtmlLocator.role("button", { name: /Welcome/ })).toHaveAttribute("aria-current", "page")
          yield* p.expect(Locator.attr("aria-current", "page")).toHaveCount(1)
          yield* p.expectMount(ScrollToCurrent({ current: "welcome" }))
        }),
      { links: false }
    ))

  test("unlocked lessons are links with href; locked ones aren't links", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("link")).toHaveCount(3)
        yield* p.expect(HtmlLocator.role("link", { name: /Welcome/ })).toHaveAttribute("href", "/lessons/welcome")
        yield* p.expect(Locator.inside(lesson("handover"), Locator.tag("a"))).toHaveCount(0)
        yield* p.expect(Locator.inside(lesson("final"), Locator.tag("a"))).toHaveCount(0)
        // With no reason, a locked lesson can't take focus at all.
        yield* p.expect(Locator.inside(lesson("final"), Locator.tag("button"))).toHaveCount(0)
        expect(p.root.all(Locator.inside(lesson("final"), Locator.attr("tabindex")))).toHaveLength(0)
        // With a reason, it is a button that does nothing, described by the reason, so the tooltip can show it.
        const locked = Locator.inside(lesson("handover"), Locator.tag("button"))
        yield* p.expect(locked).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(lesson("handover")).toHaveText(contains("Pass the quiz in section 1 first"))
        const described = attrsOf(p.root.get(locked))["aria-describedby"]
        expect(described).toBeDefined()
      })
    ))

  test("a section folds and unfolds from its button, which takes keyboard focus", () =>
    play((p) =>
      Effect.gen(function*() {
        const toggle = HtmlLocator.role("button", { name: /Triage basics/ })
        expect(p.root.get(toggle)._tag === "Element" && p.root.get(toggle).tag).toBe("button")
        expect(attrsOf(p.root.get(toggle)).tabindex).toBeUndefined()
        yield* p.focus(toggle)
        yield* p.expect(toggle).toBeFocused()
        // A native button: Enter and Space press it, as a click does.
        yield* p.click(toggle)
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "false")
        yield* p.expect(Locator.attr("data-section", "basics")).toHaveAttribute("data-closed", "")
        yield* p.click(toggle)
        yield* p.expect(toggle).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(Locator.attr("data-section", "basics")).toHaveAttribute("data-open", "")
        yield* p.expect(lesson("welcome")).toHaveCount(1)
      })
    ))

  test("minutes are written by Intl in the locale", () =>
    play(
      (p) =>
        Effect.gen(function*() {
          yield* p.expect(Locator.inside(lesson("check"), Locator.attr("data-minutes"))).toHaveText("1,5 min")
          yield* p.expect(Locator.inside(lesson("scales"), Locator.attr("data-minutes"))).toHaveText("12 min")
        }),
      { locale: "pt-BR", links: true }
    ))

  test("minutes in English, and the label gets the number and its formatted text", () => {
    expect(courseOutlineLabels.minutes({ minutes: 4, formatted: "4 min" })).toBe("4 min")
    expect(courseOutlineLabels.done({ done: 1, count: 1 })).toBe("1 of 1 lesson done")
    expect(courseOutlineLabels.sectionProgress({ done: 2, count: 3 })).toBe("2/3")
    return play(
      (p) => p.expect(Locator.inside(lesson("check"), Locator.attr("data-minutes"))).toHaveText("1.5 min"),
      { locale: "en", links: true }
    )
  })
})

// A translation words a section's whole name, in its own order.
const Translated = Html.component({ name: "CourseOutlineTranslated", model: Schema.Struct({}), message: Msg }).make({
  init: () => ({}),
  update: { Toggled: ($) => $.model, Selected: ($) => $.model },
  view: (h) =>
    CourseOutline(h, {
      id: "translated",
      title: "Triagem",
      sections,
      open: [],
      onToggle: (id) => Msg.Toggled({ id }),
      labels: {
        done: ({ count, done }) => `${done}/${count} concluídas`,
        section: ({ progress, title }) => `${progress} — ${title}`
      }
    })
})

describe("CourseOutline labels", () => {
  test("a section's name comes whole from labels.section, given its title and done text", () =>
    Effect.runPromise(
      HtmlPlay.make(Translated, {}).pipe(
        Effect.flatMap((p) => p.expect(HtmlLocator.role("button", { name: "1/3 concluídas — Triage basics" })).toHaveCount(1)),
        Effect.scoped,
        Effect.provide(TestHost.layer()),
        Effect.provide(TestClock.layer())
      ) as Effect.Effect<void>
    ))
})
