// Tabs that are links: one that follows its address and one that doesn't.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Tabs } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { TabsLink, TabsList, TabsPanel, TabsRoot } from "../ui/tabs.ts"

const Msg = UiSchema.TaggedEnum({ Tab: { value: Schema.String } })

const Page = Html.component({ name: "TabsLinkPage", model: Schema.Struct({ tab: Schema.String }), message: Msg }).make({
  init: () => ({ tab: "overview" }),
  update: { Tab: ($, { value }) => $.evolve({ tab: value }) },
  view: (h, model) =>
    h.main.children(
      Tabs(h, {
        key: "tabs",
        props: { value: model.tab, tabs: [{ value: "overview" }, { value: "activity" }] },
        onEmit: { Selected: ({ value }) => Msg.Tab({ value }) },
        view: (tabs) =>
          TabsRoot(h, tabs).children(
            TabsList(h, tabs).attr("aria-label", "Project").children(
              TabsLink(h, tabs, { value: "overview", href: "#overview" }).children("Overview"),
              TabsLink(h, tabs, { value: "activity", href: "#activity", follow: false }).children("Activity")
            ),
            TabsPanel(h, tabs, { value: "overview" })?.children("Stats"),
            TabsPanel(h, tabs, { value: "activity" })?.children("Changes")
          )
      }),
      h.output.attr("data-tab", model.tab)
    )
})

const mount = HtmlPlay.make(Page, { tab: "overview" })
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const role = HtmlLocator.role

describe("TabsLink", () => {
  test("follows its href by default", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("tab", { name: "Overview" })).toHaveAttribute("href", "#overview")
      })
    ))

  test("with follow: false, has no href to follow, and a click only activates it", () =>
    play((p) =>
      Effect.gen(function*() {
        const activity = role("tab", { name: "Activity" })
        // The kit sets the tab's own click handler, so only a link without an address stays put.
        yield* p.expect(Locator.and(Locator.tag("a"), Locator.attr("href", "#activity"))).toHaveCount(0)
        yield* p.click(activity)
        yield* p.expect(Locator.tag("output")).toHaveAttribute("data-tab", "activity")
        yield* p.expect(activity).toHaveAttribute("aria-selected", "true")
        yield* p.expect(role("tabpanel", { name: "Activity" })).toHaveCount(1)
      })
    ))
})
