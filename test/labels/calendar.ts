import { DateTime } from "effect"
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, calendarLabels, CalendarRoot } from "../../ui/calendar.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const day = DateTime.makeUnsafe("2026-12-11T00:00:00Z")

// The month's name, the weekdays and each day's date come from the kit's `locale` prop.
export default {
  component: "calendar",
  english: calendarLabels,
  view: (h, labels) =>
    Calendar(h, {
      key: "fixture",
      props: { value: day, month: day, today: day, locale: "pt-BR" },
      onEmit: { Picked: () => noop, RequestedMonth: () => noop },
      view: (calendar) =>
        CalendarRoot(h, calendar).children(
          CalendarHeader(h, calendar, { labels }),
          CalendarGrid(h, calendar, { locale: "pt-BR" })
        )
    })
} satisfies LabelFixture
