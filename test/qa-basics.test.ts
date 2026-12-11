// Regressions found by using the basic controls in a browser: a loading
// icon button, an arrow on a logical side in right-to-left, focus after a
// tag is removed, and playground previews that can be pressed.
import { readFileSync } from "node:fs"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import RemovableTags from "../site/examples/badge/02-removable-tags.ts"
import TogglePlayground from "../site/playgrounds/toggle.ts"
import ToggleGroupPlayground from "../site/playgrounds/toggle-group.ts"
import { Button, buttonVariants } from "../ui/button.ts"
import { arrowClass } from "../ui/positioning.ts"

const run = <A, R>(mount: Effect.Effect<A, unknown, R>, steps: (p: A) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const button = (name: string) => HtmlLocator.role("button", { name })

describe("button: loading icon button", () => {
  const Msg = UiSchema.TaggedEnum({ Saved: {} })
  const Page = Html.component({ name: "QaBasicsIconLoading", model: Schema.Struct({}), message: Msg }).make({
    init: () => ({}),
    update: { Saved: ($) => $.model },
    view: (h) =>
      h.main.children(
        Button(h, { size: "icon", loading: true, onPress: Msg.Saved() }).attr("aria-label", "Search").children(h.svg)
      )
  })

  test("keeps its name, and its spinner stands in for the icon", () =>
    run(HtmlPlay.make(Page, {}), (p) =>
      Effect.gen(function*() {
        const search = button("Search")
        yield* p.expect(search).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(search).toHaveAttribute("data-loading", "")
        yield* p.expect(Locator.inside(search, Locator.className("animate-spin"))).toHaveCount(1)
      })
    ))

  test("only the square sizes hide what follows the spinner", () => {
    const hides = "[&[data-loading]>:not(:first-child)]:hidden"
    expect(buttonVariants({ size: "icon" })).toContain(hides)
    expect(buttonVariants({ size: "icon-sm" })).toContain(hides)
    expect(buttonVariants()).not.toContain(hides)
    expect(buttonVariants({ size: "lg" })).not.toContain(hides)
  })
})

describe("positioning: arrow on a logical side", () => {
  test("sits on the inline edge facing the anchor, and turns over in right-to-left", () => {
    const start = arrowClass({ side: "inline-start" })
    const end = arrowClass({ side: "inline-end" })
    expect(start).toContain("-end-[5px]")
    expect(start).not.toContain("-right-[5px]")
    expect(start).toContain("rtl:rotate-[225deg]")
    expect(end).toContain("-start-[5px]")
    expect(end).not.toContain("-left-[5px]")
    expect(end).toContain("rtl:rotate-[225deg]")
  })

  test("the physical sides are unchanged", () => {
    expect(arrowClass({ side: "left" })).toContain("-right-[5px]")
    expect(arrowClass({ side: "right" })).toContain("-left-[5px]")
    expect(arrowClass({ side: "left" })).not.toContain("rtl:")
  })
})

describe("badge: removable tags example", () => {
  const Page = Html.component({ name: "QaBasicsTags", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
    init: () => ({}),
    update: { Noop: ($) => $.model },
    view: (h) => h.main.children(RemovableTags(h))
  })

  test("focus moves to the next tag's button, then the list when none is left", () =>
    run(HtmlPlay.make(Page, {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Remove night shift"))
        yield* p.expect(button("Remove night shift")).toHaveCount(0)
        yield* p.expect(button("Remove cardiology")).toBeFocused()
        yield* p.click(button("Remove cardiology"))
        yield* p.expect(button("Remove urgent")).toBeFocused()
        yield* p.click(button("Remove urgent"))
        yield* p.expect(HtmlLocator.role("group", { name: "Tags" })).toBeFocused()
      })
    ))
})

describe("playgrounds: the preview can be pressed", () => {
  test("toggle: pressing the preview flips aria-pressed", () =>
    run(HtmlPlay.make(TogglePlayground, {}), (p) =>
      Effect.gen(function*() {
        const pin = button("Pin to sidebar")
        yield* p.expect(pin).toHaveAttribute("aria-pressed", "true")
        yield* p.click(pin)
        yield* p.expect(pin).toHaveAttribute("aria-pressed", "false")
        yield* p.click(pin)
        yield* p.expect(pin).toHaveAttribute("aria-pressed", "true")
      })
    ))

  test("toggle group: pressing an item presses it and releases the other", () =>
    run(HtmlPlay.make(ToggleGroupPlayground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Week")).toHaveAttribute("aria-pressed", "true")
        yield* p.click(button("Day"))
        yield* p.expect(button("Day")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(button("Week")).toHaveAttribute("aria-pressed", "false")
      })
    ))
})

describe("docs", () => {
  test("button group's usage presses its buttons with onPress, as the button's docs ask", () => {
    const source = readFileSync("site/docs/button-group.ts", "utf8")
    expect(source).not.toContain(".on(\"click\"")
    expect(source).toContain("onPress: Msg.Archived()")
  })
})
