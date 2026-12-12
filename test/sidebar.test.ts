// The sidebar: labels in any script make ids of their own.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Sidebar } from "../ui/sidebar.ts"

const Page = Html.component({ name: "SidebarPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    ...["Главное", "Основное", "★"].map((label) =>
      Sidebar(h, { label, collapsed: false, onToggle: { _tag: "Noop" as const }, groups: [{ items: [{ id: "home", label: "Home", href: "/" }] }] })
    )
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("Sidebar", () => {
  test("labels in another script, or with no letters, give each sidebar its own id", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("navigation", { name: "Главное" })).toHaveAttribute("id", "sidebar-главное")
        yield* p.expect(HtmlLocator.role("navigation", { name: "Основное" })).toHaveAttribute("id", "sidebar-основное")
        yield* p.expect(HtmlLocator.role("navigation", { name: "★" })).toHaveAttribute("id", /^sidebar-\w+$/)
        yield* p.expect(Locator.attr("aria-controls", "sidebar-главное-links")).toHaveCount(1)
      })
    ))
})
