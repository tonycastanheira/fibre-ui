// The progress ring: its value stays within its range, and a value that is not a number shows as none.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { ProgressRing } from "../ui/progress-ring.ts"

const Page = Html.component({ name: "ProgressRingPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    ProgressRing(h, { label: "Over", value: 150, locale: "en-GB" }),
    ProgressRing(h, { label: "Under", value: -10, locale: "en-GB" }),
    ProgressRing(h, { label: "Unknown", value: Number.NaN, locale: "en-GB" })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const ring = (name: string) => HtmlLocator.role("progressbar", { name })

describe("ProgressRing", () => {
  test("aria-valuenow stays between 0 and max, and NaN shows as 0%, never NaN%", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(ring("Over")).toHaveAttribute("aria-valuenow", "100")
        yield* p.expect(ring("Under")).toHaveAttribute("aria-valuenow", "0")
        yield* p.expect(ring("Unknown")).toHaveAttribute("aria-valuenow", "0")
        yield* p.expect(ring("Unknown")).toHaveAttribute("aria-valuetext", "0%")
        yield* p.expect(Locator.text("NaN")).toHaveCount(0)
        yield* p.expect(Locator.attr("stroke-dashoffset", /NaN/)).toHaveCount(0)
      })
    ))
})
