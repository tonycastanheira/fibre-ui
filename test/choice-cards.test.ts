// Choice cards: a value with spaces still names and describes its card.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { ChoiceCards } from "../ui/choice-cards.ts"

const Page = Html.component({ name: "ChoiceCardsPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    ChoiceCards(h, {
      label: "Delivery",
      value: null,
      onPick: () => ({ _tag: "Noop" as const }),
      items: [
        { value: "next day", title: "Next day", description: "Order by 5pm" },
        { value: "two days", title: "Two days", description: "Free" }
      ]
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("ChoiceCards", () => {
  test("ids are single tokens, so a value with spaces still names and describes its card", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("aria-labelledby", /\s/)).toHaveCount(0)
        yield* p.expect(Locator.attr("aria-describedby", /\s/)).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("radio", { name: "Next day" })).toHaveAttribute("aria-describedby", "delivery-0-description")
        yield* p.expect(Locator.attr("id", "delivery-0-description")).toHaveText("Order by 5pm")
        yield* p.expect(HtmlLocator.role("radio", { name: "Two days" })).toHaveCount(1)
      })
    ))
})
