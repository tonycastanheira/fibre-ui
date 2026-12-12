// The gauge: where its needle points, for ranges of any width.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Gauge } from "../ui/gauge.ts"

const Page = Html.component({ name: "GaugePage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Gauge(h, { label: "Share", value: 0.25, max: 0.5, locale: "en-GB" }),
      Gauge(h, { label: "Flat", value: 3, min: 3, max: 3, locale: "en-GB" })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const needle = (label: string) => Locator.inside(Locator.attr("aria-label", label), Locator.tag("line"))

describe("Gauge", () => {
  test("a range narrower than 1 is shared out in full: half of 0 to 0.5 points straight up", () =>
    play((p) =>
      Effect.gen(function*() {
        // Straight up from the centre (100, 95), 62 long.
        yield* p.expect(needle("Share")).toHaveAttribute("x2", "100")
        yield* p.expect(needle("Share")).toHaveAttribute("y2", "33")
      })
    ))

  test("with no range at all, a value at min fills the arc", () =>
    play((p) =>
      Effect.gen(function*() {
        // Pointing right, at the arc's end.
        yield* p.expect(needle("Flat")).toHaveAttribute("x2", "162")
      })
    ))
})
