// The sortable list: each handle is named by a label function that takes one object.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { SortableList } from "../ui/sortable-list.ts"

const Page = Html.component({ name: "SortableListPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    SortableList(h, {
      key: "order",
      label: "Priorities",
      rows: [{ id: "a", label: "Safety" }, { id: "b", label: "Rota" }],
      onReorder: () => ({ _tag: "Noop" as const }),
      labels: { handle: ({ label }) => `Mover ${label}` }
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("SortableList", () => {
  test("names each handle from labels.handle({ label })", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("button", { name: "Mover Safety" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Mover Rota" })).toHaveCount(1)
      })
    ))
})
