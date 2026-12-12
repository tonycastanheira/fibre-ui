// The plan: its count, written by `labels.progress` or by `progress`, which
// takes one object.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Plan, type Task } from "../ui/plan.ts"

const tasks: ReadonlyArray<Task> = [
  { id: "a", label: "Read", state: "done" },
  { id: "b", label: "Search", state: "working" }
]

const Page = Html.component({ name: "PlanPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Plan(h, { title: "Default", tasks, locale: "en-GB", class: "default" }),
      Plan(h, { title: "Own", tasks, progress: ({ done, total }) => `${done} de ${total} feitas`, class: "own" })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("Plan", () => {
  test("counts what's done, from labels.progress or from progress's object", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.inside(Locator.className("default"), Locator.text("1 of 2 done"))).toHaveCount(1)
        yield* p.expect(Locator.inside(Locator.className("own"), Locator.text("1 de 2 feitas"))).toHaveCount(1)
      })
    ))
})
