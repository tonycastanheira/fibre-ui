import { DateTime } from "effect"
import { DatePicker } from "effect/ui/kit"
import {
  DatePickerCalendar,
  DatePickerControl,
  DatePickerInput,
  datePickerLabels,
  DatePickerPopup,
  DatePickerTrigger
} from "../../ui/date-picker.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const month = DateTime.makeUnsafe("2026-11-01T00:00:00Z")

export default {
  component: "date-picker",
  english: datePickerLabels,
  // Open, in Portuguese, so the month and day names are the locale's too.
  view: (h, labels) =>
    DatePicker(h, {
      key: "fixture",
      props: { value: null, open: true, month, today: month, locale: "pt-BR" },
      onEmit: { Picked: () => noop, RequestedOpen: () => noop, RequestedClose: () => noop, RequestedMonth: () => noop },
      view: (datePicker) =>
        DatePickerControl(h).children(
          DatePickerInput(h, datePicker, { element: h.input.attr("aria-label", "Consulta"), labels }),
          DatePickerTrigger(h, datePicker, { labels }),
          DatePickerPopup(h, datePicker).attr("aria-label", "Data da consulta").children(DatePickerCalendar(h, datePicker, { labels }))
        )
    })
} satisfies LabelFixture
