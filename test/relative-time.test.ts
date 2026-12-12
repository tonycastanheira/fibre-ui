import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { RelativeTime, relativeTime, relativeTimeFull, relativeTimeParts } from "../ui/relative-time.ts"

const now = new Date("2026-06-15T12:00:00Z")
const s = 1000
const minute = 60 * s
const hour = 60 * minute
const day = 24 * hour
const week = 7 * day
const year = 365 * day
const at = (offset: number) => new Date(now.getTime() + offset)

describe("relativeTimeParts", () => {
  // Each boundary: just under half a unit short of the next unit stays in the
  // smaller unit, rounded; from half a unit short, it rounds up to the next.
  const boundaries = [
    { below: 59.4 * s, unit: "second", value: 59, at: 59.5 * s, next: "minute", nextValue: 1 },
    { below: hour - 31 * s, unit: "minute", value: 59, at: hour - 30 * s, next: "hour", nextValue: 1 },
    { below: day - 31 * minute, unit: "hour", value: 23, at: day - 30 * minute, next: "day", nextValue: 1 },
    { below: 4 * week - 13 * hour, unit: "day", value: 27, at: 4 * week - 12 * hour, next: "week", nextValue: 4 },
    { below: year - 4 * day, unit: "week", value: 52, at: year - 3.5 * day, next: "year", nextValue: 1 }
  ] as const

  test.each(boundaries)("$unit below the boundary, $next at it, in the future", (b) => {
    expect(relativeTimeParts({ date: at(b.below), now })).toEqual({ unit: b.unit, value: b.value })
    expect(relativeTimeParts({ date: at(b.at), now })).toEqual({ unit: b.next, value: b.nextValue })
  })

  test.each(boundaries)("$unit below the boundary, $next at it, in the past", (b) => {
    expect(relativeTimeParts({ date: at(-b.below), now })).toEqual({ unit: b.unit, value: -b.value })
    expect(relativeTimeParts({ date: at(-b.at), now })).toEqual({ unit: b.next, value: -b.nextValue })
  })

  test("counts round to the nearest whole unit, the same either way", () => {
    expect(relativeTimeParts({ date: at(2 * day + 20 * hour), now })).toEqual({ unit: "day", value: 3 })
    expect(relativeTimeParts({ date: at(2 * day + 6 * hour), now })).toEqual({ unit: "day", value: 2 })
    expect(relativeTimeParts({ date: at(-(2 * day + 20 * hour)), now })).toEqual({ unit: "day", value: -3 })
    expect(relativeTimeParts({ date: at(-(2 * day + 6 * hour)), now })).toEqual({ unit: "day", value: -2 })
    // Halves round away from zero in the past too.
    expect(relativeTimeParts({ date: at(90 * s), now })).toEqual({ unit: "minute", value: 2 })
    expect(relativeTimeParts({ date: at(-90 * s), now })).toEqual({ unit: "minute", value: -2 })
    // A moment computed a few milliseconds before drawing still reads whole.
    expect(relativeTimeParts({ date: at(6 * day - 5), now })).toEqual({ unit: "day", value: 6 })
  })

  test("a count that rounds up to the next unit's size moves up a unit", () => {
    expect(relativeTimeParts({ date: at(59.6 * minute), now })).toEqual({ unit: "hour", value: 1 })
    expect(relativeTimeParts({ date: at(23.7 * hour), now })).toEqual({ unit: "day", value: 1 })
  })

  test("the same moment is zero seconds, never minus zero", () => {
    expect(relativeTimeParts({ date: now, now })).toEqual({ unit: "second", value: 0 })
    expect(Object.is(relativeTimeParts({ date: at(-400), now }).value, 0)).toBe(true)
  })
})

describe("relativeTime", () => {
  test("says the distance in English, past and future", () => {
    expect(relativeTime({ date: at(-3 * day), now, locale: "en" })).toBe("3 days ago")
    expect(relativeTime({ date: at(2 * hour), now, locale: "en" })).toBe("in 2 hours")
    expect(relativeTime({ date: at(-2 * year), now, locale: "en" })).toBe("2 years ago")
    expect(relativeTime({ date: at(5 * week), now, locale: "en" })).toBe("in 5 weeks")
    expect(relativeTime({ date: now, now, locale: "en" })).toBe("now")
  })

  test("rounds to the nearest unit and steps up rather than say 60 minutes", () => {
    expect(relativeTime({ date: at(2 * day + 20 * hour), now, locale: "en" })).toBe("in 3 days")
    expect(relativeTime({ date: at(2 * day + 6 * hour), now, locale: "en" })).toBe("in 2 days")
    expect(relativeTime({ date: at(59.6 * minute), now, locale: "en" })).toBe("in 1 hour")
  })

  test("says it in Portuguese with pt-BR", () => {
    expect(relativeTime({ date: at(-3 * day), now, locale: "pt-BR" })).toBe("há 3 dias")
    expect(relativeTime({ date: at(2 * hour), now, locale: "pt-BR" })).toBe("em 2 horas")
    expect(relativeTime({ date: now, now, locale: "pt-BR" })).toBe("agora")
  })

  test("short style uses the locale's short words", () => {
    expect(relativeTime({ date: at(-3 * hour), now, locale: "en", style: "short" })).toBe("3 hr. ago")
  })
})

const Msg = UiSchema.TaggedEnum({ Hide: {} })

const Page = Html.component({
  name: "RelativeTimePage",
  props: Schema.Struct({ refresh: Schema.Boolean }),
  model: Schema.Struct({ shown: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ shown: true }),
  update: { Hide: () => ({ shown: false }) },
  view: (h, model) =>
    h.main.children(
      h.button.on("click", Msg.Hide()).children("hide"),
      model.shown
        ? RelativeTime(h, { date: at(-5 * minute), now, locale: "en", refresh: h.props.refresh, class: "extra" })
        : null,
      RelativeTime(h, { date: at(3 * day), now, locale: "pt-BR", style: "long" })
    )
})

const mount = (refresh: boolean) => HtmlPlay.make(Page, { refresh })

const play = (
  steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>,
  refresh = false
) =>
  Effect.runPromise(
    Effect.gen(function*() {
      yield* TestClock.setTime(now.getTime())
      const p = yield* mount(refresh)
      yield* steps(p)
    }).pipe(
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const times = Locator.tag("time")
const past = Locator.attr("datetime", at(-5 * minute).toISOString())
const future = Locator.attr("datetime", at(3 * day).toISOString())
const pendingSleeps = TestClock.testClockWith((clock) => Effect.sync(() => clock.stateUnsafe().sleeps.length))
const attrsOf = (node: TestHost.TestNode): Record<string, string> => (node._tag === "Element" ? node.attrs : {})

describe("RelativeTime", () => {
  test("a time element with the exact moment, the words and the full date as its tooltip", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(times).toHaveCount(2)
        const first = p.root.get(past)
        yield* p.expect(past).toHaveText("5 minutes ago")
        expect(attrsOf(first).datetime).toBe(at(-5 * minute).toISOString())
        expect(attrsOf(first).title).toBe(relativeTimeFull({ date: at(-5 * minute), locale: "en" }))
        expect(attrsOf(first).class).toContain("extra")
        yield* p.expect(future).toHaveText("em 3 dias")
        expect(attrsOf(p.root.get(future)).title).toBe(relativeTimeFull({ date: at(3 * day), locale: "pt-BR" }))
      })
    ))

  test("without refresh, the words stay as drawn", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* TestClock.adjust("3 minutes")
        yield* p.expect(past).toHaveText("5 minutes ago")
      })
    ))

  test("with refresh, the words move on every minute, and stop once removed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(past).toHaveText("5 minutes ago")
        expect(yield* pendingSleeps).toBe(1)
        yield* TestClock.adjust("1 minute")
        yield* p.expect(past).toHaveText("6 minutes ago")
        yield* TestClock.adjust("2 minutes")
        yield* p.expect(past).toHaveText("8 minutes ago")
        yield* p.click(HtmlLocator.role("button", { name: "hide" }))
        yield* p.expect(times).toHaveCount(1)
        // The ticker's Stream is closed: nothing is pending on the clock any more.
        expect(yield* pendingSleeps).toBe(0)
      }), true))

  test("with refresh, a redraw with a newer now counts from it, not from an older tick", () =>
    Effect.runPromise(
      Effect.gen(function*() {
        yield* TestClock.setTime(now.getTime())
        const p = yield* HtmlPlay.make(Redrawn, {})
        yield* p.expect(Locator.tag("time")).toHaveText("5 minutes ago")
        // One tick, at 12:01; then the parent draws at 12:03 a date 30 seconds before that.
        yield* TestClock.adjust("1 minute")
        yield* p.expect(Locator.tag("time")).toHaveText("6 minutes ago")
        yield* p.click(HtmlLocator.role("button", { name: "redraw" }))
        yield* p.expect(Locator.tag("time")).toHaveText("30 seconds ago")
      }).pipe(
        Effect.scoped,
        Effect.provide(TestHost.layer()),
        Effect.provide(TestClock.layer())
      ) as Effect.Effect<void>
    ))
})

const RedrawMsg = UiSchema.TaggedEnum({ Redraw: {} })

// Draws a refreshing time, then on "redraw" a new date and a newer `now`, as a page that recomputes both does.
const Redrawn = Html.component({
  name: "RelativeTimeRedrawn",
  model: Schema.Struct({ drawn: Schema.Number }),
  message: RedrawMsg
}).make({
  init: () => ({ drawn: now.getTime() }),
  update: { Redraw: ($) => ({ ...$.model, drawn: now.getTime() + 3 * minute }) },
  view: (h, model) =>
    h.main.children(
      h.button.on("click", RedrawMsg.Redraw()).children("redraw"),
      RelativeTime(h, {
        key: "redrawn",
        date: new Date(model.drawn === now.getTime() ? at(-5 * minute).getTime() : model.drawn - 30_000),
        now: new Date(model.drawn),
        locale: "en",
        refresh: true
      })
    )
})
