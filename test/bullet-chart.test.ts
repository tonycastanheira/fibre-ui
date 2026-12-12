// The bullet chart: its meter value stays within its range, whatever it is given.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { BulletChart } from "../ui/bullet-chart.ts"

const Page = Html.component({ name: "BulletChartPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    BulletChart(h, { label: "Over", value: 140, target: 100, max: 120, locale: "en-GB" }),
    BulletChart(h, { label: "Under", value: -3, target: 10, max: 20, locale: "en-GB" }),
    BulletChart(h, { label: "Unknown", value: Number.NaN, target: 10, max: 20, locale: "en-GB" })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const meter = (name: string) => HtmlLocator.role("meter", { name })

describe("BulletChart", () => {
  test("aria-valuenow stays between 0 and max, and is never NaN; the value text keeps the number given", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(meter("Over")).toHaveAttribute("aria-valuenow", "120")
        yield* p.expect(meter("Over")).toHaveAttribute("aria-valuetext", "140, target 100")
        yield* p.expect(meter("Under")).toHaveAttribute("aria-valuenow", "0")
        yield* p.expect(meter("Unknown")).toHaveAttribute("aria-valuenow", "0")
        yield* p.expect(Locator.attr("style", /NaN/)).toHaveCount(0)
      })
    ))
})
