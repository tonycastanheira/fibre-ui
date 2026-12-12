// The basic controls over the Effect UI kit: button, button group, toggle,
// toggle group, kbd, badge, separator and spinner.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { ToggleGroup } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Badge, BadgeDot, BadgeRemove, badgeVariants } from "../ui/badge.ts"
import { Button, buttonVariants } from "../ui/button.ts"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "../ui/button-group.ts"
import { Kbd, KbdGroup } from "../ui/kbd.ts"
import { Separator } from "../ui/separator.ts"
import { Spinner } from "../ui/spinner.ts"
import { Toggle } from "../ui/toggle.ts"
import { ToggleGroupItem, ToggleGroupRoot } from "../ui/toggle-group.ts"

const Msg = UiSchema.TaggedEnum({
  Saved: {},
  Bold: { pressed: Schema.Boolean },
  Styles: { value: Schema.Array(Schema.String) },
  Removed: {}
})

const styles = ["bold", "italic", "underline"] as const

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    saves: Schema.Number,
    bold: Schema.Boolean,
    styles: Schema.Array(Schema.String),
    tag: Schema.Boolean
  }),
  message: Msg
}).make({
  init: () => ({ saves: 0, bold: false, styles: ["italic"], tag: true }),
  update: {
    Saved: ($) => $.evolve({ saves: $.model.saves + 1 }),
    Bold: ($, { pressed }) => $.evolve({ bold: pressed }),
    Styles: ($, { value }) => $.evolve({ styles: value }),
    Removed: ($) => $.evolve({ tag: false })
  },
  view: (h, model) =>
    h.main.children(
      Button(h, { onPress: Msg.Saved() }).children("Save"),
      Button(h, { variant: "outline", loading: true, onPress: Msg.Saved() }).children("Publishing"),
      Button(h, { size: "icon", variant: "ghost" }).attr("aria-label", "Search"),
      ButtonGroup(h, { label: "Pages" }).children(
        Button(h, { variant: "outline" }).children("Previous"),
        ButtonGroupText(h).children("Page 2 of 8"),
        ButtonGroupSeparator(h),
        Button(h, { variant: "outline" }).children("Next")
      ),
      Toggle(h, {
        props: { pressed: model.bold },
        onToggle: ({ pressed }) => Msg.Bold({ pressed })
      }).attr("aria-label", "Bold"),
      ToggleGroup(h, {
        key: "styles",
        props: { value: model.styles, items: styles.map((value) => ({ value })), multiple: true },
        onEmit: ({ value }) => Msg.Styles({ value }),
        view: (group) =>
          ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Text style").children(
            styles.map((value) => ToggleGroupItem(h, group, { variant: "outline", value }).attr("aria-label", value))
          )
      }),
      h.p.children("Press ", KbdGroup(h, { keys: ["Ctrl", "K"] }), " or ", Kbd(h).children("Esc")),
      Badge(h, { variant: "success" }).children(BadgeDot(h), "Paid"),
      model.tag
        ? Badge(h, { variant: "secondary" }).children("design", BadgeRemove(h, { label: "Remove design" }).on("click", Msg.Removed()))
        : "",
      Separator(h),
      Separator(h, { props: { orientation: "vertical" } }),
      Separator(h, { variant: "label" }).children("or"),
      Spinner(h, { label: "Loading invoices" }),
      Spinner(h, { decorative: true }),
      h.output.attrs({ "data-saves": String(model.saves), "data-bold": String(model.bold), "data-styles": model.styles.join(",") })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const button = (name: string) => HtmlLocator.role("button", { name })

describe("button", () => {
  test("a press sends onPress; it is type=button", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Save")).toHaveAttribute("type", "button")
        yield* p.click(button("Save"))
        yield* p.expect(output).toHaveAttribute("data-saves", "1")
      })
    ))

  test("loading stays focusable, says it is disabled, shows a hidden spinner and sends nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        const publishing = button("Publishing")
        yield* p.expect(publishing).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(publishing).toHaveAttribute("disabled", false)
        yield* p.expect(publishing).toHaveAttribute("data-loading", "")
        yield* p.click(publishing)
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-saves", "0")
        yield* p.focus(publishing)
        yield* p.expect(publishing).toBeFocused()
      })
    ))

  test("an icon button is named by its aria-label", () =>
    play((p) => p.expect(button("Search")).toHaveCount(1)))

  test("buttonVariants keeps the caller's class last", () => {
    expect(buttonVariants({ size: "icon-sm", class: "size-6" })).toContain("size-6")
    expect(buttonVariants({ size: "icon-sm", class: "size-6" })).not.toContain("size-7")
  })
})

describe("button group", () => {
  test("is a named group with a separator between buttons", () =>
    play((p) =>
      Effect.gen(function*() {
        const group = HtmlLocator.role("group", { name: "Pages" })
        yield* p.expect(group).toHaveAttribute("data-orientation", "horizontal")
        yield* p.expect(Locator.inside(group, HtmlLocator.role("button"))).toHaveCount(2)
        yield* p.expect(Locator.inside(group, HtmlLocator.role("separator"))).toHaveAttribute("aria-orientation", "vertical")
        yield* p.expect(Locator.inside(group, Locator.text("Page 2 of 8"))).toHaveCount(1)
      })
    ))
})

describe("toggle", () => {
  test("aria-pressed follows the model, and a click flips it", () =>
    play((p) =>
      Effect.gen(function*() {
        const bold = button("Bold")
        yield* p.expect(bold).toHaveAttribute("aria-pressed", "false")
        yield* p.click(bold)
        yield* p.expect(output).toHaveAttribute("data-bold", "true")
        yield* p.expect(bold).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(bold).toHaveAttribute("data-pressed", "")
      })
    ))
})

describe("toggle group", () => {
  test("one Tab stop; arrows move focus without pressing; a click presses", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Text style" })).toHaveAttribute("data-variant", "outline")
        yield* p.expect(button("italic")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(button("bold")).toHaveAttribute("tabindex", "0")
        yield* p.expect(button("italic")).toHaveAttribute("tabindex", "-1")
        yield* p.focus(button("bold"))
        yield* p.keydown(button("bold"), "ArrowRight")
        yield* p.expect(button("italic")).toBeFocused()
        yield* p.expect(output).toHaveAttribute("data-styles", "italic")
        yield* p.keydown(button("italic"), "End")
        yield* p.expect(button("underline")).toBeFocused()
        yield* p.click(button("underline"))
        yield* p.expect(output).toHaveAttribute("data-styles", "italic,underline")
        yield* p.expect(button("underline")).toHaveAttribute("aria-pressed", "true")
      })
    ))
})

describe("display", () => {
  test("kbd: one <kbd> per key, in a group that isn't a key", () =>
    play((p) => p.expect(Locator.tag("kbd")).toHaveCount(3)))

  test("badge: the words carry the status; the dot is hidden; remove is a named button", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Paid")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-badge-dot")).toHaveAttribute("aria-hidden", "true")
        const remove = button("Remove design")
        yield* p.expect(remove).toHaveAttribute("type", "button")
        yield* p.click(remove)
        yield* p.expect(remove).toHaveCount(0)
      })
    ))

  test("badgeVariants gives a link a hover colour", () => {
    expect(badgeVariants({ variant: "outline" })).toContain("[a&]:hover:bg-accent")
  })

  test("separator: a role with its orientation; the label variant's text is not inside a separator", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("separator")).toHaveCount(3)
        yield* p.expect(Locator.and(Locator.attr("role", "separator"), Locator.attr("aria-orientation", "horizontal"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "separator"), Locator.attr("data-orientation", "vertical"))).toHaveCount(2)
        const label = Locator.and(Locator.attr("role", "none"), Locator.text("or"))
        yield* p.expect(label).toHaveCount(1)
        yield* p.expect(label).toHaveAttribute("aria-orientation", false)
      })
    ))

  test("spinner: a named status, or hidden when decorative", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("status", { name: "Loading invoices" })).toHaveCount(1)
        yield* p.expect(Locator.attr("role", "status")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.attr("aria-hidden", "true"), Locator.className("animate-spin"))).toHaveCount(2)
      })
    ))
})
