// The comparison table: the highlighted plan's header, worded whole by a label.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { ComparisonTable, comparisonTableLabels } from "../ui/comparison-table.ts"

const sections = [{ title: "Basics", rows: [{ feature: "SSO", values: [false, true] }] }]

const Page = Html.component({ name: "ComparisonPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      ComparisonTable(h, { caption: "English", plans: ["Free", "Team"], highlight: 1, sections }),
      ComparisonTable(h, { caption: "Translated", plans: ["Grátis", "Equipe"], highlight: 1, sections, labels: { recommended: ({ plan }) => `Recomendado: ${plan}` } }),
      ComparisonTable(h, { caption: "Own word", plans: ["Solo", "Group"], highlight: 1, sections, highlightLabel: "Most chosen" })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("ComparisonTable", () => {
  test("the highlighted plan's header is worded whole by labels.recommended", () =>
    play((p) =>
      Effect.gen(function*() {
        expect(comparisonTableLabels.recommended({ plan: "Team" })).toBe("Team, Recommended")
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Team, Recommended" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Recomendado: Equipe" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Group, Most chosen" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Free" })).toHaveCount(1)
      })
    ))
})
