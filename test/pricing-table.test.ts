// The pricing table: two features with the same words both show.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { PricingTable } from "../ui/pricing-table.ts"

const Page = Html.component({ name: "PricingTablePage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    PricingTable(h, {
      label: "Plans",
      plans: [{ id: "team", name: "Team", price: "€8", features: ["Support", "Exports", "Support"], action: h.a.attr("href", "/team").children("Choose Team") }]
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("PricingTable", () => {
  test("features with the same words are all drawn", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.text("Support", { exact: true }))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.text("Exports", { exact: true }))).toHaveCount(1)
      })
    ))
})
