// The sparkline's scale: bars stay inside the drawing whatever the values' signs.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Sparkline } from "../ui/sparkline.ts"

const Page = Html.component({ name: "SparklinePage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Sparkline(h, { label: "Losses", kind: "bars", values: [-5, -3, -4], width: 30, height: 28, locale: "en-GB" }),
      Sparkline(h, { label: "Gains", kind: "bars", values: [5, 3, 4], width: 30, height: 28, locale: "en-GB" })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

// The bars of the sparkline named "<name>: …" at a given top and height.
const bars = ({ height, name, top }: { readonly name: string; readonly top: string; readonly height: string }) =>
  Locator.inside(
    Locator.attr("aria-label", new RegExp(`^${name}: `)),
    Locator.and(Locator.tag("rect"), Locator.attr("y", top), Locator.attr("height", height))
  )

describe("Sparkline", () => {
  test("all-negative bars hang from 0 at the top, inside the drawing", () =>
    play((p) =>
      Effect.gen(function*() {
        // The scale runs from -5 to 0: 0 at y = 2, -5 at y = 26, so -5 is 24px tall and -3 is 14.4.
        yield* p.expect(bars({ name: "Losses", top: "2", height: "24" })).toHaveCount(1)
        yield* p.expect(Locator.inside(Locator.attr("aria-label", /^Losses: /), Locator.and(Locator.tag("rect"), Locator.attr("y", "2")))).toHaveCount(3)
      })
    ))

  test("all-positive bars stand on 0 at the bottom", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(bars({ name: "Gains", top: "2", height: "24" })).toHaveCount(1)
      })
    ))
})
