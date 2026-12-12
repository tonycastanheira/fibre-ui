// The area chart: negative values are drawn at zero, but the table keeps them.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { AreaChart } from "../ui/area-chart.ts"

const Page = Html.component({ name: "AreaChartPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    AreaChart(h, {
      title: "Balance",
      summary: "Dipped in March.",
      locale: "en-GB",
      stacked: true,
      series: [{ key: "a", label: "Ward A" }, { key: "b", label: "Ward B" }],
      data: [{ label: "Feb", values: { a: 4, b: 2 } }, { label: "Mar", values: { a: -5, b: 3 } }]
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const cell = (text: string) => Locator.and(Locator.tag("td"), Locator.text(text, { exact: true }))

describe("AreaChart", () => {
  test("the table lists a value below zero as it is, and totals what was given", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(cell("-5")).toHaveCount(1)
        // The total of -5 and 3.
        yield* p.expect(cell("-2")).toHaveCount(1)
        yield* p.expect(cell("0")).toHaveCount(0)
      })
    ))
})
