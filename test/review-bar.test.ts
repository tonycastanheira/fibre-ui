import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { ReviewBar, type ReviewBarAction, type ReviewBarState } from "../ui/review-bar.ts"

const now = new Date("2026-12-11T10:00:00Z")
const minutesBefore = (minutes: number) => new Date(now.getTime() - minutes * 60_000)

const actions: ReadonlyArray<ReviewBarAction> = [
  { id: "save", label: "Save draft" },
  { id: "review", label: "Request review", disabled: true, reason: "Fix the 3 problems first" },
  { id: "publish", label: "Publish" }
]

const Msg = UiSchema.TaggedEnum({
  Acted: { id: Schema.String },
  ShowedProblems: {},
  Started: {},
  Finished: { minutes: Schema.Number }
})

let log: Array<string> = []

// One bar for each state, and a working bar that saves on demand.
const Page = Html.component({
  name: "ReviewBarPage",
  props: Schema.Struct({ locale: Schema.optional(Schema.String) }),
  model: Schema.Struct({ saving: Schema.Boolean, minutes: Schema.Number }),
  message: Msg
}).make({
  init: () => ({ saving: false, minutes: 2 }),
  update: {
    Acted: ($, { id }) => {
      log.push(`acted ${id}`)
      return $.model
    },
    ShowedProblems: ($) => {
      log.push("problems")
      return $.model
    },
    Started: ($) => ({ ...$.model, saving: true }),
    Finished: (_, { minutes }) => ({ saving: false, minutes })
  },
  view: (h, model) =>
    h.main.children(
      h.button.on("click", Msg.Started()).children("start save"),
      h.button.on("click", Msg.Finished({ minutes: 0 })).children("finish save"),
      ...(["draft", "in-review", "published", "published-with-changes"] as const).map((state: ReviewBarState) =>
        ReviewBar(h, {
          key: `bar-${state}`,
          state,
          actions: [],
          onAction: (id) => Msg.Acted({ id }),
          labels: { region: `Course status ${state}` }
        })
      ),
      ReviewBar(h, {
        key: "main",
        state: "draft",
        savedAt: minutesBefore(model.minutes),
        now,
        saving: model.saving,
        actions,
        onAction: (id) => Msg.Acted({ id }),
        problems: 3,
        onShowProblems: () => Msg.ShowedProblems(),
        ...(h.props.locale === undefined ? {} : {
          locale: h.props.locale,
          labels: {
            saved: ({ time }) => `Salvo ${time}`,
            problems: ({ count, plural }) => (plural === "one" ? `${count} problema para corrigir` : `${count} problemas para corrigir`)
          }
        })
      }),
      ReviewBar(h, {
        key: "one",
        state: "published",
        actions: [{ id: "publish", label: "Publish changes" }],
        onAction: (id) => Msg.Acted({ id }),
        problems: 1,
        labels: { region: "Course status single" }
      })
    )
})

const mount = (props: { readonly locale?: string }) => HtmlPlay.make(Page, props)

const play = (
  steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>,
  props: { readonly locale?: string } = {}
) => {
  log = []
  return Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )
}

const region = (name: string) => HtmlLocator.role("region", { name })
const inMain = (locator: Locator.Locator) => locator.pipe(Locator.inside(region("Course status")))
const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const announcer = inMain(Locator.attr("data-chat-announcer"))
const saved = inMain(Locator.attr("data-review-bar-saved"))

describe("ReviewBar", () => {
  test("is a region named Course status, sticky to the bottom", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(region("Course status")).toHaveCount(1)
        yield* p.expect(Locator.and(region("Course status"), Locator.className("sticky"))).toHaveCount(1)
        yield* p.expect(Locator.and(region("Course status"), Locator.className("bottom-0"))).toHaveCount(1)
      })
    ))

  test("each state's badge says its name", () =>
    play((p) =>
      Effect.gen(function*() {
        const words = { draft: "Draft", "in-review": "In review", published: "Published", "published-with-changes": "Unpublished changes" }
        yield* Effect.forEach(Object.entries(words), ([state, word]) =>
          p.expect(Locator.and(region(`Course status ${state}`), Locator.attr("data-state", state))).toHaveText(new RegExp(word)))
      })
    ))

  test("shows Saving… while saving, then how long ago it saved", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(saved).toHaveText("Saved 2 minutes ago")
        yield* p.click(button("start save"))
        yield* p.expect(saved).toHaveText("Saving…")
        yield* p.click(button("finish save"))
        yield* p.expect(saved).toHaveText("Saved now")
      })
    ))

  test("writes the time in the locale", () =>
    play((p) => p.expect(saved).toHaveText("Salvo há 2 minutos"), { locale: "pt-BR" }))

  test("problems are a button that asks to show them, with the plural in words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(inMain(button("3 problems to fix")))
        expect(log).toEqual(["problems"])
        // Without `onShowProblems` the count is plain text.
        yield* p.expect(Locator.attr("data-review-bar-problems").pipe(Locator.inside(region("Course status single")))).toHaveText("1 problem to fix")
        yield* p.expect(button(/problem/).pipe(Locator.inside(region("Course status single")))).toHaveCount(0)
        yield* p.expect(Locator.attr("data-review-bar-problems").pipe(Locator.inside(region("Course status draft")))).toHaveCount(0)
      })
    ))

  test("plural problems follow the locale", () =>
    play((p) => p.expect(inMain(button("3 problemas para corrigir"))).toHaveCount(1), { locale: "pt-BR" }))

  test("an action sends its id", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(inMain(Locator.attr("data-action", "publish")))
        expect(log).toEqual(["acted publish"])
      })
    ))

  test("a disabled action stays focusable and explains why in its tooltip", () =>
    play((p) =>
      Effect.gen(function*() {
        const review = inMain(Locator.attr("data-action", "review"))
        yield* p.expect(review).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(review).toHaveAttribute("aria-describedby")
        yield* p.expect(inMain(HtmlLocator.role("tooltip"))).toHaveCount(0)
        yield* p.focus(review)
        yield* p.expect(inMain(HtmlLocator.role("tooltip"))).toHaveText(/Fix the 3 problems first/)
        yield* p.click(review)
        yield* p.expectIgnored()
        expect(log).toEqual([])
      })
    ))

  test("under 640px the other actions fold into a menu, and the main one stays", () =>
    play((p) =>
      Effect.gen(function*() {
        const inline = inMain(Locator.attr("data-review-bar-inline"))
        const menu = inMain(Locator.attr("data-review-bar-menu"))
        yield* p.expect(Locator.and(inline, Locator.className("hidden"))).toHaveCount(1)
        yield* p.expect(Locator.and(inline, Locator.className("@min-[40rem]/review-bar:flex"))).toHaveCount(1)
        yield* p.expect(Locator.and(menu, Locator.className("@min-[40rem]/review-bar:hidden"))).toHaveCount(1)
        // The main action is in neither.
        yield* p.expect(Locator.attr("data-action", "publish").pipe(Locator.inside(inline))).toHaveCount(0)
        yield* p.expect(Locator.attr("data-action", "publish").pipe(Locator.inside(menu))).toHaveCount(0)
        yield* p.expect(Locator.attr("data-action", "save").pipe(Locator.inside(inline))).toHaveCount(1)

        yield* p.click(inMain(button("More actions")))
        yield* p.expect(HtmlLocator.role("menuitem", { name: "Save draft" })).toHaveCount(1)
        // A disabled item is off, and shows its reason.
        const review = HtmlLocator.role("menuitem", { name: /Request review/ })
        yield* p.expect(review).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(review).toHaveText(/Fix the 3 problems first/)
        yield* p.click(HtmlLocator.role("menuitem", { name: "Save draft" }))
        expect(log).toEqual(["acted save"])
        yield* p.expect(HtmlLocator.role("menuitem")).toHaveCount(0)
      })
    ))

  test("a bar with one action has no menu", () =>
    play((p) => p.expect(Locator.attr("data-review-bar-menu").pipe(Locator.inside(region("Course status single")))).toHaveCount(0)))

  test("says Saved after Saving…, at most once a minute", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(announcer).toHaveText("")
        yield* p.click(button("start save"))
        yield* p.expect(announcer).toHaveText("")
        yield* p.click(button("finish save"))
        yield* p.expect(announcer).toHaveText("Saved now")
        yield* TestClock.adjust("10 seconds")
        yield* p.expect(announcer).toHaveText("")

        // Thirty seconds after the last: not said.
        yield* TestClock.adjust("20 seconds")
        yield* p.click(button("start save"))
        yield* p.click(button("finish save"))
        yield* p.expect(announcer).toHaveText("")

        // A minute after the last: said again.
        yield* TestClock.adjust("30 seconds")
        yield* p.click(button("start save"))
        yield* p.click(button("finish save"))
        yield* p.expect(announcer).toHaveText("Saved now")
      })
    ))

  test("says nothing when it mounts", () =>
    play((p) => p.expect(announcer).toHaveText("")))
})
