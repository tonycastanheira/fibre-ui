// Regression tests for the marketing blocks' QA fixes: right-to-left
// alignment, 24px link targets, theme radii, the odd stat that spans a row,
// and the FAQ's rows clipped to its corners. Layout itself is proven in a
// browser; these check the classes and semantics that produce it.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Changelog } from "../ui/changelog.ts"
import { CtaBand } from "../ui/cta-band.ts"
import { Faq } from "../ui/faq.ts"
import { Hero } from "../ui/hero.ts"
import { LogoCloud } from "../ui/logo-cloud.ts"
import { StatsBand } from "../ui/stats-band.ts"
import { TeamGrid } from "../ui/team-grid.ts"
import { Testimonials } from "../ui/testimonials.ts"

const Msg = UiSchema.TaggedEnum({ Noop: {} })

const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: Msg }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.main.children(
      Hero(h, { title: "Beside a picture", align: "start", media: h.div.children("Picture") }),
      LogoCloud(h, { label: "Used by", logos: [{ name: "Harbour", href: "#harbour" }] }),
      StatsBand(h, { stats: [{ value: "1", label: "One" }, { value: "2", label: "Two" }, { value: "3", label: "Three" }] }),
      Testimonials(h, { label: "Quotes", items: [{ quote: "Great.", name: "Ana Lima" }] }),
      Faq(h, { items: [{ id: "q1", question: "Own it?", answer: "Yes." }] }),
      TeamGrid(h, { label: "Team", people: [{ name: "Ana Lima", role: "CTO", links: [{ label: "GitHub", href: "#" }] }] }),
      Changelog(h, { releases: [{ version: "1.2.0", date: "2026-12-11", changes: [{ kind: "fixed", text: "A bug." }] }] }),
      CtaBand(h, { id: "cta", title: "Start now", actions: h.a.attr("href", "#").children("Go") })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("marketing blocks QA", () => {
  test("hero with align start aligns to the start of the line, so it mirrors right to left", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.className("text-start")).toHaveCount(1)
        yield* p.expect(Locator.className("text-left")).toHaveCount(0)
      })
    ))

  test("the changelog's rule sits on the start side, not the physical left", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.className("border-s"), Locator.className("ps-6"))).toHaveCount(1)
        yield* p.expect(Locator.className("border-l")).toHaveCount(0)
      })
    ))

  test("small links are at least 24px tall targets", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("link", { name: "Harbour" }), Locator.className("min-h-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("link", { name: "Ana Lima on GitHub" }), Locator.className("min-h-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("link", { name: "1.2.0" }), Locator.className("min-h-6"))).toHaveCount(1)
      })
    ))

  test("an odd last stat spans the second row below lg instead of leaving a gap", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.className("last:odd:col-span-2")).toHaveCount(3)
        yield* p.expect(Locator.and(Locator.tag("dt"), Locator.text("Three"))).toHaveCount(1)
      })
    ))

  test("the FAQ clips its rows' hover to its rounded corners", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.className("divide-y"), Locator.className("overflow-hidden"))).toHaveCount(1)
      })
    ))

  test("corners follow the theme's radius, not fixed Tailwind radii", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.className("rounded-xl")).toHaveCount(0)
        yield* p.expect(Locator.className("rounded-2xl")).toHaveCount(0)
        yield* p.expect(Locator.and(HtmlLocator.role("region", { name: "Start now" }), Locator.className("rounded-lg"))).toHaveCount(1)
      })
    ))
})
