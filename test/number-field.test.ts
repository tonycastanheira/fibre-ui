// The number field's stacked steppers: each a 24px square, the WCAG 2.5.8
// target size, in a group tall enough to hold both. The browser check measures it.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { NumberField } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { NumberFieldGroup, NumberFieldInput, NumberFieldRoot, NumberFieldSteppers } from "../ui/number-field.ts"

const Msg = UiSchema.TaggedEnum({ Count: { value: Schema.NullOr(Schema.Number) } })

const Page = Html.component({ name: "NumberFieldPage", model: Schema.Struct({ count: Schema.NullOr(Schema.Number) }), message: Msg }).make({
  init: () => ({ count: 1 }),
  update: { Count: ($, { value }) => ({ count: value }) },
  view: (h, model) =>
    h.main.children(
      NumberField(h, {
        key: "count",
        props: { value: model.count, min: 0, max: 3 },
        onEmit: { Updated: ({ value }) => Msg.Count({ value }), Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldGroup(h, numberField, { variant: "stacked" }).children(
              NumberFieldInput(h, numberField, { element: h.input.attr("aria-label", "Nurses") }),
              NumberFieldSteppers(h, numberField)
            )
          )
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("NumberFieldSteppers", () => {
  test("each stepper is 24px tall in a 25px column, and the stacked group grows to hold them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("button", { name: "Increase" }), Locator.className("h-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("button", { name: "Decrease" }), Locator.className("h-6"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("div"), Locator.className("w-[25px]"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-variant", "stacked"), Locator.className("h-auto"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-variant", "stacked"), Locator.className("h-8.5"))).toHaveCount(0)
      })
    ))
})
