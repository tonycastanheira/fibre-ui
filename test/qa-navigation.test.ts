// Regressions found testing the navigation components in a browser: Previous
// and Next keep focus on the first and last page, the vertical toolbar
// example says which tool is picked, and the classes that lay out the
// navigation menu's chevron and arrow and the narrow stepper are present.
// The layout itself was checked in Chromium; the test host has none.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { NavigationMenuChevron } from "../ui/navigation-menu.ts"
import { Pagination, PaginationButton, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "../ui/pagination.ts"
import { Stepper, StepperItem, StepperText } from "../ui/stepper.ts"
import verticalToolbar from "../site/examples/toolbar/03-vertical.ts"

const total = 3

const Msg = UiSchema.TaggedEnum({ Went: { page: Schema.Number } })

const Pages = Html.component({ name: "QaPages", model: Schema.Struct({ page: Schema.Number }), message: Msg }).make({
  init: () => ({ page: 2 }),
  update: { Went: (_, { page }) => ({ page: Math.min(total, Math.max(1, page)) }) },
  view: (h, model) =>
    h.main.children(
      Pagination(h).children(
        PaginationContent(h).children(
          PaginationItem(h).children(
            PaginationPrevious(h, { iconOnly: true, disabled: model.page === 1 }).on("click", Msg.Went({ page: model.page - 1 }))
          ),
          PaginationItem(h).children(
            PaginationButton(h, { active: true, disabled: true }).attr("aria-label", `Page ${model.page}`).children(String(model.page))
          ),
          PaginationItem(h).children(
            PaginationNext(h, { disabled: model.page === total }).on("click", Msg.Went({ page: model.page + 1 })).children("Next")
          )
        )
      ),
      h.output.attr("data-page", String(model.page))
    )
})

const run = (mount: Effect.Effect<void, unknown, never>) => Effect.runPromise(mount)


const mountPages = HtmlPlay.make(Pages, {})
const playPages = (steps: (p: Effect.Success<typeof mountPages>) => Effect.Effect<void, unknown>) =>
  run(mountPages.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const role = HtmlLocator.role
const output = Locator.tag("output")

describe("pagination", () => {
  test("disabled Previous and Next are aria-disabled, not disabled, so they keep focus", () =>
    playPages((p) =>
      Effect.gen(function*() {
        const next = role("button", { name: "Next" })
        yield* p.expect(next).toHaveAttribute("aria-disabled", false)
        yield* p.focus(next)
        yield* p.click(next)
        yield* p.expect(output).toHaveAttribute("data-page", "3")
        yield* p.expect(next).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(next).toHaveAttribute("disabled", false)
        yield* p.expect(next).toBeFocused()
        // Still clickable from the keyboard: the page is clamped in `update`.
        yield* p.click(next)
        yield* p.expect(output).toHaveAttribute("data-page", "3")
        const previous = role("button", { name: "Previous page" })
        yield* p.click(previous)
        yield* p.click(previous)
        yield* p.expect(previous).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(role("button", { name: "Page 1" })).toHaveAttribute("aria-disabled", "true")
      })
    ))
})

const Toolbar = Html.component({ name: "QaToolbar", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ None: {} }) }).make({
  init: () => ({}),
  update: { None: ($) => $.model },
  view: (h) => h.main.children(verticalToolbar(h))
})

const mountToolbar = HtmlPlay.make(Toolbar, {})
const playToolbar = (steps: (p: Effect.Success<typeof mountToolbar>) => Effect.Effect<void, unknown>) =>
  run(mountToolbar.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("toolbar", () => {
  test("the vertical example presses the tool that was picked", () =>
    playToolbar((p) =>
      Effect.gen(function*() {
        yield* p.expect(role("button", { name: "Select" })).toHaveAttribute("aria-pressed", "true")
        yield* p.click(role("button", { name: "Pen" }))
        yield* p.expect(role("button", { name: "Pen" })).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(role("button", { name: "Select" })).toHaveAttribute("aria-pressed", "false")
      })
    ))
})

const Layout = Html.component({ name: "QaLayout", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ None: {} }) }).make({
  init: () => ({}),
  update: { None: ($) => $.model },
  view: (h) =>
    h.main.children(
      NavigationMenuChevron(h).attr("data-testid", "chevron"),
      Stepper(h).attr("data-testid", "stepper").children(
        StepperItem(h, { status: "upcoming" }).attr("data-testid", "step").children(StepperText(h).attr("data-testid", "text"))
      )
    )
})

const mountLayout = HtmlPlay.make(Layout, {})
const playLayout = (steps: (p: Effect.Success<typeof mountLayout>) => Effect.Effect<void, unknown>) =>
  run(mountLayout.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const has = (...classes: ReadonlyArray<string>) =>
  new RegExp(classes.map((each) => `(?=.*(?:^|\\s)${each.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?:\\s|$))`).join(""))

describe("layout classes", () => {
  test("a vertical navigation menu's chevron points to the inline end, mirrored in RTL, and only a horizontal one turns over", () =>
    playLayout((p) =>
      p.expect(Locator.testId("chevron")).toHaveAttribute(
        "class",
        has(
          "group-data-[orientation=vertical]/navigation-menu:-rotate-90",
          "group-data-[orientation=vertical]/navigation-menu:rtl:rotate-90",
          "group-data-[orientation=horizontal]/navigation-menu:group-data-[popup-open]/navigation-trigger:rotate-180"
        )
      )
    ))

  test("a narrow horizontal stepper keeps only the current and failed steps' text on screen", () =>
    playLayout((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.testId("stepper")).toHaveAttribute("class", has("@container/stepper"))
        yield* p.expect(Locator.testId("step")).toHaveAttribute(
          "class",
          has("@max-md/stepper:group-data-[orientation=horizontal]/stepper:data-[status=upcoming]:flex-none")
        )
        yield* p.expect(Locator.testId("text")).toHaveAttribute(
          "class",
          has(
            "@max-md/stepper:group-data-[orientation=horizontal]/stepper:group-data-[status=complete]/step:sr-only",
            "@max-md/stepper:group-data-[orientation=horizontal]/stepper:group-data-[status=upcoming]/step:sr-only"
          )
        )
      })
    ))
})
