// The leaderboard: its bars are drawn against the top value, whatever its size.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Leaderboard } from "../ui/leaderboard.ts"

const Page = Html.component({ name: "LeaderboardPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Leaderboard(h, {
        label: "Pass rate",
        locale: "en-GB",
        entries: [{ id: "a", name: "Ash ward", value: 0.25 }, { id: "b", name: "Birch ward", value: 0.5 }]
      }),
      Leaderboard(h, { label: "Nothing yet", locale: "en-GB", entries: [{ id: "c", name: "Cedar ward", value: 0 }] })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const bar = (list: string, width: string) =>
  Locator.inside(Locator.attr("aria-label", list), Locator.and(Locator.attr("aria-hidden", "true"), Locator.attr("style", new RegExp(`width: ?${width}`))))

describe("Leaderboard", () => {
  test("the top bar is full, and the rest are shares of it, even below 1", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(bar("Pass rate", "100%")).toHaveCount(1)
        yield* p.expect(bar("Pass rate", "50%")).toHaveCount(1)
      })
    ))

  test("draws no bar when the top value is 0", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(bar("Nothing yet", "0%")).toHaveCount(1)
      })
    ))
})
