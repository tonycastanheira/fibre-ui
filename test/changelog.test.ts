// The changelog: an array of markup is markup, not a list of changes, and a date it cannot read is shown as given.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Changelog } from "../ui/changelog.ts"

const Page = Html.component({ name: "ChangelogPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    Changelog(h, {
      locale: "en-GB",
      releases: [
        { version: "2.0.0", date: "2026-03-01", changes: [h.strong.children("Breaking:"), " drops the old API"] },
        { version: "1.1.0", date: "spring 2026", changes: [{ kind: "added", text: "Dark mode" }] }
      ]
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("Changelog", () => {
  test("an array of markup is drawn as markup", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("strong"), Locator.text("Breaking:"))).toHaveCount(1)
        yield* p.expect(Locator.text("drops the old API")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("list")).toHaveCount(1)
      })
    ))

  test("a date it cannot read is shown as given, with a locale, rather than thrown on", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("time"), Locator.text("spring 2026", { exact: true }))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("time"), Locator.text("1 March 2026", { exact: true }))).toHaveCount(1)
        yield* p.expect(Locator.text("Dark mode")).toHaveCount(1)
      })
    ))
})
