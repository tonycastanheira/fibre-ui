// The date picker in another language: the kit's `locale` sets the order of
// the parts and the month names, and `labels` the placeholder's letters and
// the buttons' names.
import { DateTime, Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { DatePicker } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { DatePickerCalendar, DatePickerControl, DatePickerInput, DatePickerPopup, DatePickerTrigger } from "../ui/date-picker.ts"

const day = (iso: string) => DateTime.makeUnsafe(`${iso}T00:00:00Z`)

const labels = { year: "aaaa", choose: "Escolher data", previousMonth: "Mês anterior", nextMonth: "Mês seguinte" }

const Msg = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Page = Html.component({ name: "Page", model: Schema.Struct({ open: Schema.Boolean }), message: Msg }).make({
  init: () => ({ open: false }),
  update: { Opened: ($, { open }) => $.evolve({ open }) },
  view: (h, model) =>
    DatePicker(h, {
      key: "picker",
      props: { value: null, open: model.open, month: day("2026-12-01"), today: day("2026-12-11"), locale: "pt-BR" },
      onEmit: {
        Picked: () => undefined,
        RequestedOpen: () => Msg.Opened({ open: true }),
        RequestedClose: () => Msg.Opened({ open: false }),
        RequestedMonth: () => undefined
      },
      view: (datePicker) =>
        DatePickerControl(h).children(
          DatePickerInput(h, datePicker, { element: h.input.attr("aria-label", "Consulta"), labels }),
          DatePickerTrigger(h, datePicker, { labels }),
          DatePickerPopup(h, datePicker).attr("aria-label", "Data da consulta").children(DatePickerCalendar(h, datePicker, { labels }))
        )
    })
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("DatePicker in Portuguese", () => {
  test("with locale pt-BR, the placeholder is day, month, year, in the labels' letters", () =>
    play((p) => p.expect(HtmlLocator.role("textbox", { name: "Consulta" })).toHaveAttribute("placeholder", "dd/mm/aaaa")))

  test("the calendar names the month in Portuguese, and the buttons by the labels", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Escolher data" }))
        const dialog = HtmlLocator.role("dialog", { name: "Data da consulta" })
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("grid", { name: /dezembro de 2026/ }))).toHaveCount(1)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("button", { name: "Mês anterior" }))).toHaveCount(1)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("button", { name: "Mês seguinte" }))).toHaveCount(1)
        yield* p.expect(Locator.inside(dialog, HtmlLocator.role("button", { name: /11 de dezembro de 2026/ }))).toHaveCount(1)
      })
    ))
})
