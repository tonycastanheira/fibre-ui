// The stepper's current step, including one that failed.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Stepper, StepperHeader, StepperItem, StepperText, StepperTitle } from "../ui/stepper.ts"

const Page = Html.component({ name: "StepperPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Stepper(h).attr("aria-label", "Import").children(
        StepperItem(h, { status: "complete" }).children(StepperHeader(h).children(StepperText(h).children(StepperTitle(h).children("Upload")))),
        StepperItem(h, { status: "error", current: true }).children(StepperHeader(h).children(StepperText(h).children(StepperTitle(h).children("Check")))),
        StepperItem(h, { status: "error" }).children(StepperHeader(h).children(StepperText(h).children(StepperTitle(h).children("Import"))))
      )
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("StepperItem", () => {
  test("a failed step marked current keeps aria-current; one not marked doesn't get it", () =>
    play((p) =>
      Effect.gen(function*() {
        const current = Locator.and(Locator.tag("li"), Locator.attr("aria-current", "step"))
        yield* p.expect(current).toHaveCount(1)
        yield* p.expect(current).toHaveAttribute("data-status", "error")
        yield* p.expect(Locator.inside(current, Locator.text("Check"))).toHaveCount(1)
      })
    ))
})
