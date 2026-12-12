// Onboarding: Continue waits for the step's canContinue, Skip shows only on
// optional steps, the last step finishes, Enter continues, and focus moves to
// the new step's heading, which says "Step 2 of 4".
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Input } from "../ui/input.ts"
import { Onboarding, onboardingLabels } from "../ui/onboarding.ts"

const Msg = UiSchema.TaggedEnum({
  Named: { value: Schema.String },
  Went: { index: Schema.Number },
  Skipped: {},
  Finished: {}
})

const Page = Html.component({
  name: "OnboardingPage",
  model: Schema.Struct({ name: Schema.String, current: Schema.Number, skipped: Schema.Number, finished: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ name: "", current: 0, skipped: 0, finished: false }),
  update: {
    Named: ($, { value }) => ({ ...$.model, name: value }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Skipped: ($) => ({ ...$.model, skipped: $.model.skipped + 1, current: $.model.current + 1 }),
    Finished: ($) => ({ ...$.model, finished: true })
  },
  view: (h, model) =>
    h.main.children(
      Onboarding(h, {
        id: "setup",
        current: model.current,
        steps: [
          {
            id: "name",
            title: "Name your workspace",
            description: "People see it when you invite them.",
            content: Input(h, { props: { value: model.name }, onUpdate: ({ value }) => Msg.Named({ value }) })
              .attrs({ "aria-label": "Workspace name", name: "workspace" }),
            canContinue: model.name.trim() !== ""
          },
          { id: "language", title: "Choose a language", content: h.p.children("English"), canContinue: true },
          { id: "invite", title: "Invite people", optional: true, content: h.p.children("No one yet"), canContinue: false },
          { id: "done", title: "Check your details", content: h.p.children("All set"), canContinue: true }
        ],
        onGo: (index) => Msg.Went({ index }),
        onSkip: () => Msg.Skipped(),
        onFinish: () => Msg.Finished()
      }),
      h.output.attrs({ "data-skipped": String(model.skipped), "data-finished": String(model.finished) })
    )
})

const play = (steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    HtmlPlay.make(Page, {}).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const action = (name: string) => Locator.attr("data-action", name)
const heading = Locator.attr("id", "setup-heading")
const output = Locator.tag("output")
const field = HtmlLocator.role("textbox", { name: "Workspace name" })

describe("Onboarding", () => {
  test("Continue is disabled until the step allows it, then moves on and focuses the new heading", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(heading).toHaveText("Step 1 of 4Name your workspace")
        // Nothing takes focus when the page first draws.
        yield* p.expect(heading).toBeFocused(false)
        yield* p.expect(action("back")).toHaveCount(0)
        yield* p.expect(action("continue")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(action("continue"))
        yield* p.expectIgnored()
        yield* p.expect(heading).toHaveText("Step 1 of 4Name your workspace")
        // Enter in the field: the form takes the submit, and the step stays.
        yield* p.submit(field)
        yield* p.expect(heading).toHaveText("Step 1 of 4Name your workspace")

        yield* p.type(field, "Riverside Ward")
        yield* p.expect(action("continue")).toHaveAttribute("aria-disabled", false)
        yield* p.click(action("continue"))
        yield* p.expect(heading).toHaveText("Step 2 of 4Choose a language")
        yield* p.expect(heading).toBeFocused()

        yield* p.click(action("back"))
        yield* p.expect(heading).toHaveText("Step 1 of 4Name your workspace")
        yield* p.expect(heading).toBeFocused()
      })
    ))

  test("Enter in a field continues once the step allows it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(field, "Riverside Ward")
        yield* p.submit(field)
        yield* p.expect(heading).toHaveText("Step 2 of 4Choose a language")
        yield* p.expect(heading).toBeFocused()
      })
    ))

  test("Skip shows only on an optional step, and the last step's button finishes", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(action("skip")).toHaveCount(0)
        yield* p.type(field, "Riverside Ward")
        yield* p.click(action("continue"))
        yield* p.expect(action("skip")).toHaveCount(0)
        yield* p.click(action("continue"))

        yield* p.expect(heading).toHaveText("Step 3 of 4Invite peopleOptional")
        yield* p.expect(action("continue")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(action("skip"))
        yield* p.expect(output).toHaveAttribute("data-skipped", "1")
        yield* p.expect(heading).toBeFocused()

        yield* p.expect(heading).toHaveText("Step 4 of 4Check your details")
        yield* p.expect(action("skip")).toHaveCount(0)
        yield* p.expect(action("continue")).toHaveCount(0)
        yield* p.expect(action("finish")).toHaveText("Finish")
        yield* p.click(action("finish"))
        yield* p.expect(output).toHaveAttribute("data-finished", "true")
      })
    ))

  test("the list of steps is named, marks the current step, and a done step goes back", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("list", { name: "Setup steps" })).toHaveCount(2)
        yield* p.expect(Locator.attr("aria-current", "step")).toHaveCount(2)
        yield* p.type(field, "Riverside Ward")
        yield* p.click(action("continue"))
        yield* p.click(Locator.inside(Locator.attr("data-orientation", "horizontal"), HtmlLocator.role("button", { name: /Name your workspace/ })))
        yield* p.expect(heading).toHaveText("Step 1 of 4Name your workspace")
        yield* p.expect(heading).toBeFocused()
      })
    ))
})

describe("onboardingLabels", () => {
  test("says where the step is", () => {
    expect(onboardingLabels.progress({ current: 2, count: 4 })).toBe("Step 2 of 4")
  })
})
