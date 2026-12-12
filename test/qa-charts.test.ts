// Regression tests for the chart batch's QA fixes: the data table's scroll box and
// corner header, round axis labels, phone-sized text, the bullet chart's ranges and
// target, and the calendar heatmap's key and dates. Layout-only parts (the text's size
// on screen, right-to-left filling) were checked in a browser.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { BulletChart } from "../ui/bullet-chart.ts"
import { CalendarHeatmap } from "../ui/calendar-heatmap.ts"
import { axisTicks, Chart } from "../ui/chart.ts"
import { ScatterChart } from "../ui/scatter-chart.ts"

const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      Chart(h, {
        title: "Downloads",
        summary: "Up every week.",
        kind: "bar",
        series: [{ key: "n", label: "npm" }],
        data: [{ label: "W1", values: { n: 120 } }, { label: "W2", values: { n: 300 } }]
      }),
      ScatterChart(h, {
        title: "Price and sales",
        summary: "Cheaper sells more.",
        xLabel: "Price",
        yLabel: "Sales",
        points: [{ label: "A", x: 5, y: 40 }, { label: "B", x: 30, y: 160 }]
      }),
      BulletChart(h, { label: "Quota", value: 72, target: 100, max: 100, ranges: [50, 75] }),
      BulletChart(h, { label: "Ratio", value: 0.4, target: 0.5, max: 0.8 }),
      CalendarHeatmap(h, {
        title: "Commits",
        summary: "Busy in March.",
        locale: "en-US",
        lessLabel: "Fewer",
        moreLabel: "Most",
        days: [{ date: "2026-03-02", value: 5 }, { date: "2026-03-09", value: 2 }]
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("chart frame", () => {
  test("the table scrolls in a named, focusable region", () =>
    play((p) =>
      Effect.gen(function*() {
        for (const title of ["Downloads", "Price and sales", "Commits"]) {
          // Inside the closed `<details>`, so matched by its attributes rather than its role.
          yield* p.expect(Locator.and(Locator.attr("role", "region"), Locator.attr("aria-label", `${title}, data`), Locator.attr("tabindex", "0"))).toHaveCount(1)
        }
      })
    ))

  test("no column header is empty: the blank corner carries the title for screen readers", () =>
    play((p) =>
      Effect.gen(function*() {
        const corner = (title: string) => Locator.inside(Locator.tag("thead"), Locator.and(Locator.tag("span"), Locator.className("sr-only"), Locator.text(title)))
        yield* p.expect(corner("Downloads")).toHaveCount(1)
        yield* p.expect(corner("Price and sales")).toHaveCount(1)
      })
    ))

  test("every chart's text keeps its size on screen, whatever the drawing's width", () =>
    play((p) =>
      Effect.gen(function*() {
        // Each drawing is its own size container, and its text is sized in screen pixels through `--chart-px`.
        const counterScaled = Locator.and(
          Locator.tag("svg"),
          Locator.className("[container-type:inline-size]"),
          Locator.className("[&_text]:[font-size:calc(var(--chart-px)*12)]")
        )
        yield* p.expect(counterScaled).toHaveCount(3)
        // The old step that grew the text under 448px is gone.
        yield* p.expect(Locator.and(Locator.tag("figure"), Locator.className("@container"))).toHaveCount(0)
        // A year of days doesn't shrink below its own size: it scrolls sideways in a named, focusable region.
        yield* p.expect(Locator.and(Locator.attr("role", "region"), Locator.attr("aria-label", "Commits, chart"), Locator.attr("tabindex", "0"))).toHaveCount(1)
        // The bar and scatter charts always fit, so they have no such region.
        yield* p.expect(Locator.and(Locator.attr("role", "region"), Locator.attr("aria-label", "Downloads, chart"))).toHaveCount(0)
      })
    ))

  test("the drawing keeps its shape and knows its viewBox width", async () => {
    const { html } = await Effect.runPromise(HtmlServer.renderToHtml(Page, {}))
    expect(html).toContain("aspect-ratio:640 / 240")
    expect(html).toContain("--chart-px:calc(tan(atan2(640px, 100cqw)) * 1px)")
  })
})

describe("axis labels", () => {
  test("axisTicks splits a top of 1 or 5 into fifths and 2 into quarters", () => {
    expect(axisTicks(500)).toEqual([0, 100, 200, 300, 400, 500])
    expect(axisTicks(10)).toEqual([0, 2, 4, 6, 8, 10])
    expect(axisTicks(200)).toEqual([0, 50, 100, 150, 200])
    expect(axisTicks(0.5)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5])
  })

  test("a chart up to 300 is labelled in hundreds, not at 125 and 375", () =>
    play((p) =>
      Effect.gen(function*() {
        const label = (text: string) => Locator.inside(Locator.attr("data-chart", "bar"), Locator.and(Locator.tag("text"), Locator.text(text)))
        yield* p.expect(label("400")).toHaveCount(1)
        yield* p.expect(label("125")).toHaveCount(0)
        yield* p.expect(label("375")).toHaveCount(0)
      })
    ))

  test("the scatter chart's axes use the same round labels", () =>
    play((p) =>
      Effect.gen(function*() {
        const label = (text: string) => Locator.inside(Locator.attr("data-chart", "scatter"), Locator.and(Locator.tag("text"), Locator.text(text)))
        // x up to 30 → 50 → 0, 10 … 50; y up to 160 → 200 → 0, 50 … 200.
        yield* p.expect(label("40")).toHaveCount(1)
        yield* p.expect(label("150")).toHaveCount(1)
        yield* p.expect(label("12.5")).toHaveCount(0)
      })
    ))
})

// The test host doesn't keep inline styles, so the bullet chart's widths are read from server-rendered HTML.
const html = (await Effect.runPromise(HtmlServer.renderToHtml(Page, {}))).html
const meter = (name: string) => html.slice(html.indexOf(`aria-label="${name}"`), html.indexOf("</div>", html.indexOf(`aria-label="${name}"`)))

describe("BulletChart", () => {
  test("the first range, nearest zero, is the darkest", () => {
    expect(meter("Quota")).toMatch(/width: ?50%; ?background: ?color-mix\(in oklab, var\(--muted-foreground\) 28%/)
    expect(meter("Quota")).toMatch(/width: ?100%; ?background: ?color-mix\(in oklab, var\(--muted-foreground\) 12%/)
  })

  test("fills from the start, and a target at the end of the scale stays inside the track", () => {
    expect(meter("Quota")).toMatch(/class="[^"]*start-0[^"]*bg-foreground/)
    expect(meter("Quota")).toMatch(/inset-inline-start: ?calc\(100% - 2px\)/)
  })

  test("a scale under 1 is drawn to its own max", () => {
    // 0.4 of 0.8 is half way; it used to be divided by 1.
    expect(meter("Ratio")).toMatch(/bg-foreground" style="width: ?50%/)
  })
})

describe("CalendarHeatmap", () => {
  test("has a key to its shades, hidden from screen readers", () =>
    play((p) =>
      Effect.gen(function*() {
        const key = (text: string) => Locator.inside(Locator.and(Locator.attr("aria-hidden", "true"), Locator.className("items-center")), Locator.text(text))
        yield* p.expect(key("Fewer")).toHaveCount(1)
        yield* p.expect(key("Most")).toHaveCount(1)
      })
    ))

  test("writes the busiest day in the locale", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("td"), Locator.text("Mar 2 (5)"))).toHaveCount(1)
      })
    ))
})
