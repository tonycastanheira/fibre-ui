import { DateTime } from "effect"
import { RangeCalendar } from "effect/ui/kit"
import { RangeCalendarGrid, RangeCalendarHeader, rangeCalendarLabels, RangeCalendarRoot } from "../../ui/range-calendar.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Month names, weekdays and each day's name are the kit's, written for its
// `locale` prop.
const day = DateTime.makeUnsafe("2026-03-10T00:00:00Z")

export default {
  component: "range-calendar",
  english: rangeCalendarLabels,
  view: (h, labels) =>
    RangeCalendar(h, {
      props: { value: null, month: DateTime.startOf(day, "month"), today: day, locale: "pt-BR" },
      onEmit: { Picked: () => noop, RequestedMonth: () => noop },
      view: (rangeCalendar) =>
        RangeCalendarRoot(h, rangeCalendar).children(
          RangeCalendarHeader(h, rangeCalendar, { labels }),
          RangeCalendarGrid(h, rangeCalendar)
        )
    })
} satisfies LabelFixture
