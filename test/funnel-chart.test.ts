// The funnel chart: steps that share a label, and bar widths kept inside the track.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { FunnelChart } from "../ui/funnel-chart.ts"

const Page = Html.component({ name: "FunnelPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      FunnelChart(h, {
        title: "Repeats",
        locale: "en-GB",
        steps: [{ label: "Visited", value: 100 }, { label: "Visited", value: 40 }, { label: "Paid", value: 10 }]
      }),
      FunnelChart(h, {
        title: "Odd data",
        locale: "en-GB",
        steps: [{ label: "Start", value: 10 }, { label: "Grew", value: 50 }, { label: "Negative", value: -5 }, { label: "Missing", value: Number.NaN }]
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const step = (label: string) => Locator.and(Locator.tag("span"), Locator.text(label, { exact: true }))

describe("FunnelChart", () => {
  test("draws every step when two share a label", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.inside(Locator.attr("data-chart", "funnel"), Locator.tag("li"))).toHaveCount(7)
        yield* p.expect(step("Visited")).toHaveCount(2)
        yield* p.expect(step("40% of the step before")).toHaveCount(1)
      })
    ))

  test("keeps every bar between 1% and 100% of the track", () =>
    play((p) =>
      Effect.gen(function*() {
        const bar = (width: string) => Locator.attr("style", new RegExp(`^width:${width}%;`))
        yield* p.expect(bar("100")).toHaveCount(3)
        yield* p.expect(bar("1")).toHaveCount(2)
        yield* p.expect(Locator.attr("style", /NaN|width:500%|width:-/)).toHaveCount(0)
      })
    ))
})
