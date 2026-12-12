// The stacked bar chart: its totals and shares, colours, table and tooltips.
// The tooltip shows through CSS (`group-hover`, `group-focus`), which TestHost
// doesn't apply, so these check that each part takes focus and carries its
// tooltip; the browser tests see it show.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { StackedBarChart, type StackedBarSeries } from "../ui/stacked-bar-chart.ts"

const categories = [{ id: "onboarding", label: "Onboarding" }, { id: "safety", label: "Fire safety" }]
const series: ReadonlyArray<StackedBarSeries> = [
  { id: "not-started", label: "Not started", values: [8, 5] },
  { id: "in-progress", label: "In progress", values: [16, 15] },
  { id: "done", label: "Done", values: [42, 30] }
]

const Page = Html.component({ name: "StackedPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      StackedBarChart(h, {
        label: "Completion",
        categories,
        series,
        locale: "en-GB",
        labels: { segment: ({ category, percent, series, value }) => `${category}: ${series}, ${value} people, ${percent}` }
      }),
      StackedBarChart(h, { label: "Completion share", categories, series, percent: true, locale: "en-GB" }),
      StackedBarChart(h, {
        label: "Conclusão",
        orientation: "vertical",
        locale: "pt-BR",
        categories: [{ id: "a", label: "Integração" }],
        series: [{ id: "x", label: "Concluído", values: [1234] }, { id: "y", label: "Não iniciado", values: [0] }]
      }),
      StackedBarChart(h, {
        label: "Columns",
        orientation: "vertical",
        locale: "en-GB",
        categories: [{ id: "a", label: "A ward" }, { id: "b", label: "B ward" }],
        series: [{ id: "x", label: "Early", values: [1, 2] }, { id: "y", label: "Late", values: [3, 6] }]
      }),
      StackedBarChart(h, {
        label: "Long names",
        orientation: "vertical",
        locale: "en-GB",
        categories: [
          { id: "a", label: "Induction" },
          { id: "b", label: "Safeguarding adults and children" },
          { id: "c", label: "Moving and handling" }
        ],
        series: [{ id: "x", label: "Booked", values: [1, 2, 3] }]
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

// The drawing is named "<label>. <summary>", and the table's scrolling box "<label>, data".
const drawing = (name: string) => Locator.and(Locator.tag("svg"), Locator.attr("aria-label", new RegExp(`^${name}\\. `)))
const table = (name: string) => Locator.attr("aria-label", `${name}, data`)
const chart = (name: string) => Locator.attr("data-chart", name)
const segment = (text: string) => Locator.and(Locator.attr("role", "img"), Locator.attr("tabindex"), Locator.attr("aria-label", text))
const tip = (text: string) => Locator.inside(segment(text), Locator.and(Locator.tag("span"), Locator.attr("aria-hidden", "true")))

describe("StackedBarChart", () => {
  test("totals each bar, and gives each part's share of it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(segment("Onboarding: Done, 42 people, 64%")).toHaveCount(1)
        yield* p.expect(segment("Onboarding: Not started, 8 people, 12%")).toHaveCount(1)
        yield* p.expect(segment("Fire safety: In progress, 15 people, 30%")).toHaveCount(1)
        // The default wording, with no unit.
        yield* p.expect(segment("Fire safety: Done, 30, 60%")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("66"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("50"))).toHaveCount(2)
      })
    ))

  test("bars are drawn to a round axis, or each to 100% with `percent`", () =>
    play((p) =>
      Effect.gen(function*() {
        // 600 units of plot. By value the axis tops at 100, so 30 is 180 wide; as shares, 30 of 50 is 360.
        const rect = (name: string, width: string) => Locator.inside(chart(name), Locator.and(Locator.tag("rect"), Locator.attr("width", width)))
        yield* p.expect(Locator.inside(chart("stacked-bar"), Locator.and(Locator.tag("rect"), Locator.attr("fill", "var(--chart-3)"), Locator.attr("width", "180")))).toHaveCount(1)
        yield* p.expect(rect("stacked-bar", "360")).toHaveCount(1)
        yield* p.expect(Locator.inside(chart("stacked-bar"), Locator.and(Locator.tag("text"), Locator.text("100", { exact: true })))).toHaveCount(1)
        yield* p.expect(Locator.inside(chart("stacked-bar"), Locator.and(Locator.tag("text"), Locator.text("100%")))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("rect"), Locator.attr("fill", "var(--chart-1)"), Locator.attr("width", "60"))).toHaveCount(1)
      })
    ))

  test("takes its colours from the chart roles, in series order", () =>
    play((p) =>
      Effect.gen(function*() {
        const fills = (fill: string) => Locator.inside(drawing("Completion"), Locator.and(Locator.tag("rect"), Locator.attr("fill", fill)))
        yield* p.expect(fills("var(--chart-1)")).toHaveCount(2)
        yield* p.expect(fills("var(--chart-2)")).toHaveCount(2)
        yield* p.expect(fills("var(--chart-3)")).toHaveCount(2)
        yield* p.expect(fills("var(--chart-4)")).toHaveCount(0)
        yield* p.expect(Locator.and(Locator.tag("rect"), Locator.attr("fill", /^#/))).toHaveCount(0)
      })
    ))

  test("the table has every value, its share and each bar's total", () =>
    play((p) =>
      Effect.gen(function*() {
        const cells = ["8 (12%)", "16 (24%)", "42 (64%)", "66", "5 (10%)", "15 (30%)", "30 (60%)", "50"]
        for (const cell of cells) {
          yield* p.expect(Locator.inside(table("Completion"), Locator.and(Locator.tag("td"), Locator.text(cell)))).toHaveCount(1)
        }
        for (const header of ["Not started", "In progress", "Done", "Total"]) {
          yield* p.expect(Locator.inside(table("Completion"), Locator.and(Locator.tag("th"), Locator.text(header)))).toHaveCount(1)
        }
        yield* p.expect(Locator.inside(table("Completion"), Locator.and(Locator.tag("th"), Locator.attr("scope", "row"), Locator.text("Fire safety")))).toHaveCount(1)
      })
    ))

  test("each part takes keyboard focus and carries its tooltip", () =>
    play((p) =>
      Effect.gen(function*() {
        const part = segment("Onboarding: Done, 42 people, 64%")
        yield* p.focus(part)
        yield* p.expect(part).toBeFocused()
        yield* p.expect(Locator.and(tip("Onboarding: Done, 42 people, 64%"), Locator.text("Onboarding: Done, 42 people, 64%"))).toHaveCount(1)
        yield* p.expect(Locator.and(tip("Onboarding: Done, 42 people, 64%"), Locator.className("group-focus:visible"), Locator.className("group-hover:visible"))).toHaveCount(1)
        yield* p.expect(Locator.and(tip("Onboarding: Done, 42 people, 64%"), Locator.className("duration-(--duration-fast)"), Locator.className("motion-reduce:transition-none"))).toHaveCount(1)
        yield* p.expect(Locator.and(part, Locator.className("focus-visible:ring-2"))).toHaveCount(1)
      })
    ))

  test("is one Tab stop: a named group whose first part takes Tab", () =>
    play((p) =>
      Effect.gen(function*() {
        const group = Locator.and(Locator.attr("role", "group"), Locator.attr("aria-label", "Completion, parts"))
        yield* p.expect(Locator.inside(group, Locator.attr("tabindex", "0"))).toHaveCount(1)
        yield* p.expect(Locator.inside(group, Locator.attr("tabindex", "-1"))).toHaveCount(5)
        yield* p.expect(Locator.and(segment("Onboarding: Not started, 8 people, 12%"), Locator.attr("tabindex", "0"))).toHaveCount(1)
        yield* p.expect(Locator.attr("data-segments")).toHaveCount(5)
      })
    ))

  test("arrow keys move along a bar and between bars; Home and End go to the ends", () =>
    play((p) =>
      Effect.gen(function*() {
        const expectAt = (text: string) =>
          Effect.gen(function*() {
            yield* p.expect(segment(text)).toBeFocused()
            yield* p.expect(Locator.and(segment(text), Locator.attr("tabindex", "0"))).toHaveCount(1)
          })
        yield* p.focus(segment("Onboarding: Not started, 8 people, 12%"))
        yield* p.press("ArrowLeft")
        yield* p.expectIgnored()
        yield* expectAt("Onboarding: Not started, 8 people, 12%")
        yield* p.press("ArrowRight")
        yield* expectAt("Onboarding: In progress, 16 people, 24%")
        // Down to the next bar keeps the series.
        yield* p.press("ArrowDown")
        yield* expectAt("Fire safety: In progress, 15 people, 30%")
        yield* p.press("ArrowDown")
        yield* p.expectIgnored()
        yield* expectAt("Fire safety: In progress, 15 people, 30%")
        yield* p.press("Home")
        yield* expectAt("Onboarding: Not started, 8 people, 12%")
        yield* p.press("End")
        yield* expectAt("Fire safety: Done, 30 people, 60%")
        yield* p.press("ArrowUp")
        yield* expectAt("Onboarding: Done, 42 people, 64%")
      })
    ))

  test("vertical bars swap the keys: up and down along a bar, left and right between bars", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(segment("A ward: Early, 1, 25%"))
        yield* p.press("ArrowUp")
        yield* p.expect(segment("A ward: Late, 3, 75%")).toBeFocused()
        yield* p.press("ArrowRight")
        yield* p.expect(segment("B ward: Late, 6, 75%")).toBeFocused()
        yield* p.press("ArrowDown")
        yield* p.expect(segment("B ward: Early, 2, 25%")).toBeFocused()
        yield* p.press("ArrowLeft")
        yield* p.expect(segment("A ward: Early, 1, 25%")).toBeFocused()
      })
    ))

  test("Escape hides the tooltip and keeps focus, until focus or the pointer moves to another part", () =>
    play((p) =>
      Effect.gen(function*() {
        const first = "Onboarding: Not started, 8 people, 12%"
        const second = "Onboarding: In progress, 16 people, 24%"
        yield* p.focus(segment(first))
        yield* p.press("Escape")
        yield* p.expect(segment(first)).toBeFocused()
        yield* p.expect(tip(first)).toHaveCount(0)
        // The pointer coming back over the same part leaves it hidden.
        yield* p.fire(segment(first), "pointerenter", {})
        yield* p.expect(tip(first)).toHaveCount(0)
        yield* p.press("ArrowRight")
        yield* p.expect(tip(second)).toHaveCount(1)
        yield* p.expect(tip(first)).toHaveCount(1)
        // Escape hides a tooltip the pointer shows, wherever focus is.
        yield* p.fire(segment("Fire safety: Done, 30 people, 60%"), "pointerenter", {})
        yield* p.press("Escape")
        yield* p.expect(tip("Fire safety: Done, 30 people, 60%")).toHaveCount(0)
        yield* p.expect(segment(second)).toBeFocused()
        yield* p.fire(segment(first), "pointerenter", {})
        yield* p.expect(tip("Fire safety: Done, 30 people, 60%")).toHaveCount(1)
      })
    ))

  test("a column's long name wraps onto two lines within its bar's band, cut short with …", () =>
    play((p) =>
      Effect.gen(function*() {
        const names = Locator.inside(drawing("Long names"), Locator.tag("tspan"))
        yield* p.expect(names).toHaveCount(5)
        yield* p.expect(Locator.and(Locator.tag("tspan"), Locator.text("Induction"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("tspan"), Locator.text("Safeguarding"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("tspan"), Locator.text("adults and child…"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("tspan"), Locator.text("Moving and"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("tspan"), Locator.text("handling"))).toHaveCount(1)
      })
    ))

  test("fills its container, so a box that shrinks to fit doesn't squeeze it to nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(chart("stacked-bar"), Locator.attr("class", /(^|\s)w-full(\s|$)/))).toHaveCount(2)
      })
    ))

  test("writes numbers for the locale, and leaves empty parts out of the drawing but not the table", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(chart("stacked-column")).toHaveCount(3)
        yield* p.expect(segment("Integração: Concluído, 1.234, 100%")).toHaveCount(1)
        yield* p.expect(Locator.inside(Locator.attr("aria-label", "Conclusão, parts"), Locator.attr("role", "img"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("0 (0%)"))).toHaveCount(1)
        // The summary lists the parts with `Intl.ListFormat`.
        yield* p.expect(Locator.text("Each bar is split into Concluído e Não iniciado.")).toHaveCount(1)
        yield* p.expect(Locator.text("Each bar is split into Not started, In progress and Done.")).toHaveCount(2)
      })
    ))
})

// Ids joined with "-" clash: "a-b" + "c" and "a" + "b-c" are both "a-b-c".
const Clashing = Html.component({ name: "StackedClashPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      StackedBarChart(h, {
        label: "Clash",
        locale: "en-GB",
        categories: [{ id: "a-b", label: "First ward" }, { id: "a", label: "Second ward" }],
        series: [{ id: "c", label: "Early", values: [1, 0] }, { id: "b-c", label: "Late", values: [0, 2] }]
      })
    )
})

describe("StackedBarChart with ids that join alike", () => {
  test("draws every part", () =>
    Effect.runPromise(
      HtmlPlay.make(Clashing, {}).pipe(
        Effect.flatMap((p) =>
          Effect.gen(function*() {
            yield* p.expect(segment("First ward: Early, 1, 100%")).toHaveCount(1)
            yield* p.expect(segment("Second ward: Late, 2, 100%")).toHaveCount(1)
          })
        ),
        Effect.scoped,
        Effect.provide(TestHost.layer())
      ) as Effect.Effect<void>
    ))
})
