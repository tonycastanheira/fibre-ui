// The general components: inputs, choices, display, layout and page blocks.
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { AppShell } from "../ui/app-shell.ts"
import { Banner } from "../ui/banner.ts"
import { ChoiceCards } from "../ui/choice-cards.ts"
import { ColorPicker } from "../ui/color-picker.ts"
import { DescriptionList } from "../ui/description-list.ts"
import { FeatureGrid } from "../ui/feature-grid.ts"
import { PageHeader } from "../ui/page-header.ts"
import { PasswordInput } from "../ui/password-input.ts"
import { PricingTable } from "../ui/pricing-table.ts"
import { ProgressRing } from "../ui/progress-ring.ts"
import { SearchInput, searchInputRef } from "../ui/search-input.ts"
import { SegmentedControl } from "../ui/segmented-control.ts"
import { Sparkline } from "../ui/sparkline.ts"
import { StatusDot } from "../ui/status-dot.ts"
import { TableOfContents } from "../ui/table-of-contents.ts"

const Msg = UiSchema.TaggedEnum({
  View: { value: Schema.String },
  Plan: { value: Schema.String },
  Colour: { value: Schema.String },
  Password: { value: Schema.String },
  Reveal: {},
  Query: { value: Schema.String },
  Clear: {},
  Dismiss: {}
})

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    view: Schema.String,
    plan: Schema.NullOr(Schema.String),
    colour: Schema.String,
    password: Schema.String,
    visible: Schema.Boolean,
    query: Schema.String,
    banner: Schema.Boolean
  }),
  message: Msg
}).make({
  init: () => ({ view: "list", plan: null, colour: "#7c3aed", password: "", visible: false, query: "", banner: true }),
  update: {
    View: ($, { value }) => ({ ...$.model, view: value }),
    Plan: ($, { value }) => ({ ...$.model, plan: value }),
    Colour: ($, { value }) => ({ ...$.model, colour: value }),
    Password: ($, { value }) => ({ ...$.model, password: value }),
    Reveal: ($) => ({ ...$.model, visible: !$.model.visible }),
    Query: ($, { value }) => ({ ...$.model, query: value }),
    Clear: ($) => $.set({ ...$.model, query: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("search") }).pipe(Command.asNoop)),
    Dismiss: ($) => ({ ...$.model, banner: false })
  },
  view: (h, model) =>
    AppShell(h, {
      mainElement: "div",
      header: h.span.children("Acme"),
      sidebar: h.nav.attr("aria-label", "App").children("Links"),
      children: [
        PageHeader(h, { title: "Settings", description: "Your workspace.", actions: h.button.attr("type", "button").children("Save") }),
        model.banner ? Banner(h, { tone: "warning", title: "Trial ends in 3 days", onDismiss: () => Msg.Dismiss() }) : "",
        SegmentedControl(h, {
          key: "view",
          label: "View",
          value: model.view,
          items: [{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "table", label: "Table" }],
          onPick: (value) => Msg.View({ value })
        }),
        ChoiceCards(h, {
          key: "plan",
          label: "Plan",
          value: model.plan,
          items: [{ value: "free", title: "Free", description: "For one person" }, { value: "team", title: "Team", meta: "€8" }],
          onPick: (value) => Msg.Plan({ value })
        }),
        ColorPicker(h, {
          key: "colour",
          label: "Accent",
          value: model.colour,
          swatches: [{ value: "#7C3AED", name: "Violet" }, { value: "#0ea5e9", name: "Sky" }],
          onPick: (value) => Msg.Colour({ value })
        }),
        h.label.attr("for", "pw").children("Password"),
        PasswordInput(h, {
          id: "pw",
          value: model.password,
          onUpdate: (value) => Msg.Password({ value }),
          visible: model.visible,
          onToggle: () => Msg.Reveal()
        }),
        SearchInput(h, {
          key: "search",
          label: "Search docs",
          value: model.query,
          onUpdate: (value) => Msg.Query({ value }),
          onClear: () => Msg.Clear(),
          shortcut: ["⌘", "K"]
        }),
        DescriptionList(h, { items: [{ term: "Owner", details: "Ada" }, { term: "Region", details: "EU" }] }),
        StatusDot(h, { tone: "online", label: "Online", hideLabel: true }),
        ProgressRing(h, { label: "Storage used", value: 72 }),
        Sparkline(h, { label: "Signups", values: [12, 20, 34, 30] }),
        TableOfContents(h, { items: [{ id: "a", label: "Intro" }, { id: "b", label: "Usage", level: 3 }], active: "b" }),
        PricingTable(h, {
          label: "Plans",
          plans: [
            { id: "free", name: "Free", price: "€0", features: ["One project"], action: h.a.attr("href", "#").children("Start") },
            { id: "pro", name: "Pro", price: "€12", period: "a month", features: ["Everything"], action: h.a.attr("href", "#").children("Buy"), featured: true, badge: "Most popular" }
          ]
        }),
        FeatureGrid(h, { items: [{ title: "Themes", description: "As a Schema.", href: "#themes" }] }),
        h.output.attrs({ "data-view": model.view, "data-plan": model.plan ?? "", "data-colour": model.colour, "data-password": model.password })
      ]
    })
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const radio = (name: string) => HtmlLocator.role("radio", { name })

describe("choices", () => {
  test("SegmentedControl picks with a click and the arrow keys, one Tab stop", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radiogroup", { name: "View" })).toHaveCount(1)
        yield* p.expect(radio("List")).toHaveAttribute("aria-checked", "true")
        yield* p.expect(radio("Board")).toHaveAttribute("tabindex", "-1")
        yield* p.click(radio("Board"))
        yield* p.expect(output).toHaveAttribute("data-view", "board")
        yield* p.keydown(radio("Board"), "ArrowRight")
        yield* p.expect(output).toHaveAttribute("data-view", "table")
      })
    ))

  test("ChoiceCards: each card is a radio named by its text", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radiogroup", { name: "Plan" })).toHaveCount(1)
        yield* p.click(radio("Team"))
        yield* p.expect(output).toHaveAttribute("data-plan", "team")
        yield* p.expect(radio("Free")).toHaveAttribute("aria-checked", "false")
        yield* p.expect(radio("Free")).toHaveAttribute("aria-describedby", "plan-free-description")
      })
    ))

  test("ColorPicker: swatches named in words, values in lowercase", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(radio("Violet")).toHaveAttribute("aria-checked", "true")
        yield* p.click(radio("Sky"))
        yield* p.expect(output).toHaveAttribute("data-colour", "#0ea5e9")
        yield* p.expect(Locator.and(Locator.tag("input"), Locator.attr("type", "color"))).toHaveAttribute("value", "#0ea5e9")
      })
    ))
})

describe("inputs", () => {
  test("PasswordInput hides the text until the toggle is pressed", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = Locator.attr("id", "pw")
        const toggle = HtmlLocator.role("button", { name: "Show password" })
        yield* p.expect(field).toHaveAttribute("type", "password")
        yield* p.expect(field).toHaveAttribute("autocomplete", "current-password")
        yield* p.type(field, "hunter2")
        yield* p.expect(output).toHaveAttribute("data-password", "hunter2")
        yield* p.click(toggle)
        yield* p.expect(field).toHaveAttribute("type", "text")
        yield* p.expect(toggle).toHaveAttribute("aria-pressed", "true")
      })
    ))

  test("SearchInput shows the shortcut while empty, then a clear button", () =>
    play((p) =>
      Effect.gen(function*() {
        const field = HtmlLocator.role("searchbox", { name: "Search docs" })
        yield* p.expect(Locator.tag("kbd")).toHaveCount(2)
        yield* p.type(field, "tables")
        yield* p.expect(Locator.tag("kbd")).toHaveCount(0)
        yield* p.click(HtmlLocator.role("button", { name: "Clear the search" }))
        yield* p.expect(field).toHaveValue("")
        yield* p.expect(HtmlLocator.role("button", { name: "Clear the search" })).toHaveCount(0)
      })
    ))
})

describe("display and layout", () => {
  test("Banner is a named region that can be dismissed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Trial ends in 3 days" })).toHaveCount(1)
        yield* p.click(HtmlLocator.role("button", { name: "Dismiss: Trial ends in 3 days" }))
        yield* p.expect(HtmlLocator.role("region", { name: "Trial ends in 3 days" })).toHaveCount(0)
      })
    ))

  test("the rest say what they show", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("heading", { name: "Settings", level: 1 })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("link", { name: "Skip to content" })).toHaveCount(1)
        yield* p.expect(Locator.tag("dt")).toHaveCount(2)
        yield* p.expect(Locator.text("Online")).toHaveCount(1)
        const ring = HtmlLocator.role("progressbar", { name: "Storage used" })
        yield* p.expect(ring).toHaveAttribute("aria-valuenow", "72")
        yield* p.expect(ring).toHaveAttribute("aria-valuetext", "72%")
        yield* p.expect(HtmlLocator.role("img", { name: "Signups: from 12 to 30, highest 34" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("link", { name: "Usage" })).toHaveAttribute("aria-current", "location")
        yield* p.expect(HtmlLocator.role("list", { name: "Plans" })).toHaveCount(1)
        yield* p.expect(Locator.text("Most popular")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("link", { name: "More about Themes" })).toHaveCount(1)
      })
    ))

  test("lists without bullets keep their list role, for Safari", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("role", "list"), Locator.attr("aria-label", "Plans"))).toHaveCount(1)
        // Each plan's features, the table of contents and the feature grid.
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("pt-4"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("border-l"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("sm:grid-cols-2"))).toHaveCount(2)
      })
    ))
})
