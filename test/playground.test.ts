// The playground's controls: a choice is a segmented control while its
// options fit side by side in the 16rem panel, and a select otherwise, so a
// long value such as "published-with-changes" is never cut off.
import { Effect } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { playground } from "../site/playground.ts"

const Playground = playground({
  name: "test",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: ["sm", "default", "lg"], initial: "default" },
    { kind: "choice", name: "variant", label: "Variant", options: ["default", "outline", "secondary"], initial: "default" },
    { kind: "choice", name: "state", label: "State", options: ["draft", "in-review", "published", "published-with-changes"], initial: "draft" },
    { kind: "choice", name: "type", label: "Type", options: ["success", "error", "warning", "info"], initial: "info" },
    { kind: "choice", name: "tone", label: "Tone", options: ["a", "b", "c", "d", "e"], initial: "a" }
  ],
  render: (h, values) => h.p.children(values.text("state")),
  code: (values) => values.text("state")
})

const run = <A, R>(mount: Effect.Effect<A, unknown, R>, steps: (p: A) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const segmented = (label: string) => Locator.and(Locator.attr("role", "radiogroup"), Locator.attr("aria-label", label))
const select = (name: string) => Locator.and(Locator.tag("select"), Locator.attr("id", `playground-test-${name}`))

describe("playground choices", () => {
  test("short options that fit side by side are a segmented control", () =>
    run(HtmlPlay.make(Playground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.expect(segmented("Size")).toHaveCount(1)
        yield* p.expect(segmented("Variant")).toHaveCount(1)
        yield* p.expect(select("size")).toHaveCount(0)
      })
    ))

  test("options too long for one row, or more than four, are a select", () =>
    run(HtmlPlay.make(Playground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.expect(segmented("State")).toHaveCount(0)
        yield* p.expect(select("state")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("option"), Locator.text("published-with-changes"))).toHaveCount(1)
        yield* p.expect(select("type")).toHaveCount(1)
        yield* p.expect(select("tone")).toHaveCount(1)
      })
    ))
})
