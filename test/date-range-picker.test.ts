// Date range picker: the presets for a fixed day, typed dates, the range on
// the button written by `formatRange` in English and Portuguese, Apply and
// Cancel, `min` and `max`, and one month on a narrow screen.
import { Effect, Layer, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay, TestMediaQueries } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { type DateRangePickerLabels, DateRangePicker, dateRangePresets, formatDateRange } from "../ui/date-range-picker.ts"

const now = new Date(2026, 10, 15, 14, 30)

const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

// Intl puts thin and narrow spaces around the dash: read them as plain spaces.
const plain = (text: string) => text.replace(/\s+/g, " ")

const portuguese: Partial<DateRangePickerLabels> = {
  trigger: ({ label, range }) => `${label}: ${range}`,
  empty: "Qualquer data",
  presets: "Períodos rápidos",
  last7Days: "Últimos 7 dias",
  last30Days: "Últimos 30 dias",
  thisMonth: "Este mês",
  lastMonth: "Mês passado",
  thisYear: "Este ano",
  start: "Data inicial",
  end: "Data final",
  apply: "Aplicar",
  cancel: "Cancelar",
  previousMonth: "Mês anterior",
  nextMonth: "Mês seguinte",
  year: "aaaa"
}

const Msg = UiSchema.TaggedEnum({ Changed: { start: Schema.String, end: Schema.String } })

const Props = Schema.Struct({
  locale: Schema.String,
  start: Schema.NullOr(Schema.String),
  end: Schema.NullOr(Schema.String),
  min: Schema.NullOr(Schema.String),
  max: Schema.NullOr(Schema.String)
})

const local = (text: string) => {
  const [year = 0, month = 1, day = 1] = text.split("-").map(Number)
  return new Date(year, month - 1, day)
}

const Page = Html.component({
  name: "DateRangePickerPage",
  props: Props,
  model: Schema.Struct({ start: Schema.NullOr(Schema.String), end: Schema.NullOr(Schema.String), changes: Schema.Number }),
  message: Msg
}).make({
  init: ({ props }) => ({ start: props.start, end: props.end, changes: 0 }),
  update: { Changed: ($, { end, start }) => ({ start, end, changes: $.model.changes + 1 }) },
  view: (h, model) =>
    h.main.children(
      DateRangePicker(h, {
        id: "assigned",
        label: h.props.locale === "pt-BR" ? "Atribuído entre" : "Assigned between",
        ...(model.start === null || model.end === null ? {} : { value: { start: local(model.start), end: local(model.end) } }),
        onChange: ({ end, start }) => Msg.Changed({ start: iso(start), end: iso(end) }),
        now,
        locale: h.props.locale,
        ...(h.props.locale === "pt-BR" ? { labels: portuguese } : {}),
        ...(h.props.min === null ? {} : { min: local(h.props.min) }),
        ...(h.props.max === null ? {} : { max: local(h.props.max) })
      }),
      h.output.attrs({ "data-range": model.start === null ? "" : `${model.start}/${model.end}`, "data-changes": String(model.changes) })
    )
})

type Options = Partial<typeof Props.Type> & { readonly narrow?: boolean }

const play = (options: Options, steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    HtmlPlay.make(Page, { locale: "en-GB", start: null, end: null, min: null, max: null, ...options }).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      // Without the fake media queries nothing reports the width, and the picker keeps two months.
      Effect.provide(options.narrow === true ? Layer.merge(TestHost.layer(), TestMediaQueries.layer) : TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const textbox = (name: string) => HtmlLocator.role("textbox", { name })
const output = Locator.tag("output")
const open = (p: HtmlPlay.HtmlPlay<any, any, any, any>) => p.click(button(/^Assigned between:/))

describe("dateRangePresets", () => {
  test("counts each preset from the day of a fixed now", () => {
    const ranges = dateRangePresets({ now }).map((preset) => [preset.id, preset.label, iso(preset.range.start), iso(preset.range.end)])
    expect(ranges).toEqual([
      ["last-7-days", "Last 7 days", "2026-11-09", "2026-11-15"],
      ["last-30-days", "Last 30 days", "2026-10-17", "2026-11-15"],
      ["this-month", "This month", "2026-11-01", "2026-11-15"],
      ["last-month", "Last month", "2026-10-01", "2026-10-31"],
      ["this-year", "This year", "2026-01-01", "2026-11-15"]
    ])
  })

  test("crosses into the year before in early January", () => {
    const ranges = dateRangePresets({ now: new Date(2027, 0, 3) }).map((preset) => [iso(preset.range.start), iso(preset.range.end)])
    expect(ranges).toEqual([
      ["2026-12-28", "2027-01-03"],
      ["2026-12-05", "2027-01-03"],
      ["2027-01-01", "2027-01-03"],
      ["2026-12-01", "2026-12-31"],
      ["2027-01-01", "2027-01-03"]
    ])
  })

  test("takes its names from labels", () => {
    expect(dateRangePresets({ now, labels: portuguese }).map((preset) => preset.label)).toEqual([
      "Últimos 7 dias",
      "Últimos 30 dias",
      "Este mês",
      "Mês passado",
      "Este ano"
    ])
  })
})

describe("formatDateRange", () => {
  test("writes the range with formatRange, in English and Portuguese", () => {
    const range = { start: new Date(2026, 10, 1), end: new Date(2026, 10, 30) }
    expect(plain(formatDateRange({ range, locale: "en-GB" }))).toBe("1 – 30 Nov 2026")
    expect(plain(formatDateRange({ range, locale: "pt-BR" }))).toBe("1 – 30 de nov. de 2026")
    const across = { start: new Date(2026, 11, 5), end: new Date(2027, 0, 4) }
    expect(plain(formatDateRange({ range: across, locale: "pt-BR" }))).toBe("5 de dez. de 2026 – 4 de jan. de 2027")
  })
})

describe("DateRangePicker", () => {
  test("the button shows the applied range, written for the locale", () =>
    Effect.gen(function*() {
      yield* Effect.promise(() =>
        play({ start: "2026-11-01", end: "2026-11-30" }, (p) =>
          p.expect(button("Assigned between: 1 – 30 Nov 2026")).toHaveCount(1))
      )
      yield* Effect.promise(() =>
        play({ locale: "pt-BR", start: "2026-11-01", end: "2026-11-30" }, (p) =>
          p.expect(button("Atribuído entre: 1 – 30 de nov. de 2026")).toHaveCount(1))
      )
      yield* Effect.promise(() => play({}, (p) => p.expect(button("Assigned between: Any dates")).toHaveCount(1)))
    }).pipe(Effect.runPromise))

  test("a preset fills in its range, and Apply sends it", () =>
    play({}, (p) =>
      Effect.gen(function*() {
        yield* open(p)
        const dialog = HtmlLocator.role("dialog", { name: "Assigned between" })
        yield* p.expect(Locator.inside(dialog, button("Apply"))).toHaveAttribute("aria-disabled", "true")
        yield* p.click(button("Last month"))
        yield* p.expect(button("Last month")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(textbox("Start date")).toHaveValue("01/10/2026")
        yield* p.expect(textbox("End date")).toHaveValue("31/10/2026")
        yield* p.expect(output).toHaveAttribute("data-changes", "0")
        yield* p.click(button("Apply"))
        yield* p.expect(output).toHaveAttribute("data-range", "2026-10-01/2026-10-31")
        yield* p.expect(dialog).toHaveCount(0)
        yield* p.expect(button("Assigned between: 1 – 31 Oct 2026")).toHaveCount(1)
      })
    ))

  test("a preset that reaches past min or max is disabled; one inside them still picks", () =>
    play({ min: "2026-11-01", max: "2026-11-30" }, (p) =>
      Effect.gen(function*() {
        yield* open(p)
        // Last 30 days, last month and this year start before min; last 7 days and this month fit.
        yield* p.expect(button("Last 30 days")).toHaveAttribute("disabled", "")
        yield* p.expect(button("Last month")).toHaveAttribute("disabled", "")
        yield* p.expect(button("This year")).toHaveAttribute("disabled", "")
        yield* p.expect(Locator.and(Locator.attr("data-preset"), Locator.attr("disabled"))).toHaveCount(3)
        yield* p.click(button("This month"))
        yield* p.expect(button("This month")).toHaveAttribute("aria-pressed", "true")
      })
    ))

  test("typed dates set the range, in order", () =>
    play({}, (p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.type(textbox("Start date"), "20/11/2026")
        yield* p.keydown(textbox("Start date"), "Enter")
        yield* p.type(textbox("End date"), "03/11/2026")
        yield* p.keydown(textbox("End date"), "Enter")
        yield* p.click(button("Apply"))
        yield* p.expect(output).toHaveAttribute("data-range", "2026-11-03/2026-11-20")
      })
    ))

  test("Cancel drops what was chosen, and the next opening starts from the applied range", () =>
    play({ start: "2026-11-01", end: "2026-11-30" }, (p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.click(button("Last 7 days"))
        yield* p.expect(textbox("Start date")).toHaveValue("09/11/2026")
        yield* p.click(button("Cancel"))
        yield* p.expect(HtmlLocator.role("dialog")).toHaveCount(0)
        yield* p.expect(output).toHaveAttribute("data-changes", "0")
        yield* p.expect(button("Assigned between: 1 – 30 Nov 2026")).toHaveCount(1)
        yield* open(p)
        yield* p.expect(textbox("Start date")).toHaveValue("01/11/2026")
        yield* p.expect(textbox("End date")).toHaveValue("30/11/2026")
        yield* p.expect(button("Last 7 days")).toHaveAttribute("aria-pressed", "false")
      })
    ))

  test("a typed day outside min and max is ignored, and days past max can't be picked", () =>
    play({ min: "2026-11-02", max: "2026-11-20" }, (p) =>
      Effect.gen(function*() {
        yield* open(p)
        yield* p.type(textbox("Start date"), "01/11/2026")
        yield* p.keydown(textbox("Start date"), "Enter")
        yield* p.expect(textbox("Start date")).toHaveValue("")
        yield* p.type(textbox("Start date"), "05/11/2026")
        yield* p.keydown(textbox("Start date"), "Enter")
        yield* p.expect(textbox("Start date")).toHaveValue("05/11/2026")
        yield* p.expect(button(/^Saturday, 21 November 2026/)).toHaveAttribute("disabled", "")
        yield* p.expect(Locator.and(button(/^Friday, 20 November 2026/), Locator.attr("disabled"))).toHaveCount(0)
      })
    ))

  test("shows two months, and one on a narrow screen", () =>
    Effect.gen(function*() {
      yield* Effect.promise(() =>
        play({}, (p) =>
          Effect.gen(function*() {
            yield* open(p)
            yield* p.expect(HtmlLocator.role("grid")).toHaveCount(2)
          })
        )
      )
      yield* Effect.promise(() =>
        play({ narrow: true }, (p) =>
          Effect.gen(function*() {
            yield* open(p)
            yield* p.expect(HtmlLocator.role("grid")).toHaveCount(1)
          })
        )
      )
    }).pipe(Effect.runPromise))

  test("in Portuguese, every word comes from labels and the fields read day, month, year", () =>
    play({ locale: "pt-BR" }, (p) =>
      Effect.gen(function*() {
        yield* p.click(button(/^Atribuído entre:/))
        const dialog = HtmlLocator.role("dialog", { name: "Atribuído entre" })
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("group", { name: "Períodos rápidos" }))).toHaveCount(1)
        yield* p.expect(textbox("Data inicial")).toHaveAttribute("placeholder", "dd/mm/aaaa")
        yield* p.expect(HtmlLocator.role("grid", { name: /novembro de 2026/ })).toHaveCount(1)
        yield* p.click(button("Este mês"))
        yield* p.click(button("Aplicar"))
        yield* p.expect(button("Atribuído entre: 1 – 15 de nov. de 2026")).toHaveCount(1)
      })
    ))
})
