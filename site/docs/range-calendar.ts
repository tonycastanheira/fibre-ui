import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking a start and an end date where seeing the days between them helps, such as booking leave or a stay.",
    "A date range inside a popover, beside two date fields people can also type into.",
    "A filter for a report's period, where the range is usually a few days or weeks."
  ],
  whenNotToUse: [
    { text: "Picking a single day.", instead: "calendar" },
    { text: "A single date in a form, where typing is quicker than clicking.", instead: "date-picker" },
    { text: "A known date far from today, such as a date of birth.", instead: "date-field" },
    { text: "Showing activity over time, not picking dates.", instead: "calendar-heatmap" }
  ],
  usage: `
import { DateTime, Schema } from "effect"
import { RangeCalendar } from "effect/ui/kit"
import { RangeCalendarGrid, RangeCalendarHeader, RangeCalendarRoot } from "#ui/range-calendar"

// In the model: \`range: Schema.NullOr(Schema.Struct({ start: Schema.DateTimeUtc, end: Schema.DateTimeUtc }))\`,
// \`month: Schema.DateTimeUtc\` (the first shown month) and \`today: Schema.DateTimeUtc\`.
// In the messages: \`PickedRange: { start: Schema.DateTimeUtc, end: Schema.DateTimeUtc }\`,
// \`MovedMonth: { month: Schema.DateTimeUtc }\`.
RangeCalendar(h, {
  key: "leave",
  props: { value: model.range, month: model.month, today: model.today, locale: "en-GB" },
  onEmit: {
    Picked: ({ start, end }) => Msg.PickedRange({ start, end }),
    RequestedMonth: ({ month }) => Msg.MovedMonth({ month })
  },
  view: (rangeCalendar) =>
    RangeCalendarRoot(h, rangeCalendar).children(
      RangeCalendarHeader(h, rangeCalendar),
      RangeCalendarGrid(h, rangeCalendar, { unavailable: (date) => DateTime.getPartUtc(date, "weekDay") === 0 })
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus between the previous and next month buttons and one day of the grid. Only one day is a Tab stop." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "Move focus one day back or forward, swapped in a right-to-left layout. While a start is set, the range preview follows focus." },
    { keys: ["ArrowUp", "ArrowDown"], action: "Move focus one week back or forward." },
    { keys: ["Home", "End"], action: "Move focus to the start or end of the week." },
    { keys: ["PageUp", "PageDown"], action: "Move focus one month back or forward, showing that month." },
    { keys: ["Shift+PageUp", "Shift+PageDown"], action: "Move focus one year back or forward." },
    { keys: ["Enter", "Space"], action: "The first press sets the start of the range; the second sets the end and picks the range. Pressing the start again picks that one day." },
    { keys: ["Escape"], action: "Clears a start that has been set but not finished." }
  ],
  accessibility: [
    "The grid is a `grid` with `aria-multiselectable`, named by the month heading. Each day is a button named by its full date, so a screen reader says \"Thursday 12 November 2026, button\", and every day of the picked range is `aria-selected`.",
    "Today has `aria-current=\"date\"`. The month heading is a polite live region, so moving to another month is announced.",
    "The previous and next buttons get an accessible name from the kit when they have none of their own.",
    "Unavailable days stay focusable with `aria-disabled=\"true\"` and are struck through, so their state doesn't rest on colour. Days outside `min` and `max` are disabled and can't be focused.",
    "The ends of the range are filled with the brand colour and set in bold. The days between sit on a soft brand band with a brand rule along its top and bottom edges, so the range shows by shape as well as colour. In dark mode the band is the brand mixed with the background, darker than the ends, since a dark theme's soft brand can be as bright as the brand. Still say the range in text nearby, such as \"Leave from 12 to 15 November\".",
    "A range may span unavailable days. Check that in your own code and say why if you refuse it."
  ],
  motion: "A day's background changes over the theme's fast duration on hover and when it joins or leaves the range, and so do the month buttons. With `prefers-reduced-motion: reduce`, every change is instant.",
  responsive: "The calendar is as wide as its seven 32px columns, about 250px with the card's padding, so one month fits a phone. Several months side by side do not, so show one on a narrow screen. Each day is a 32px square; a touch press works as a click, but there is no hover preview on touch, so the range shows after the second tap.",
  aiNotes: [
    "Pass `labels` (a `Partial<RangeCalendarLabels>`) to `RangeCalendarHeader` to translate the month buttons' names, \"Previous month\" and \"Next month\". Month names, weekdays and day names follow the kit's `locale` prop.",
    "`props.value`, `props.month` and `props.today` are required; take `today` from the local day, as `calendar` describes. Both `value` and `month` are controlled: update `value` from `Picked` and `month` from `RequestedMonth`, or the calendar can't move.",
    "`value` is `{ start, end }` or `null`, as midnight-UTC `DateTime.Utc` values. `Picked` gives both ends in order.",
    "Pass `locale` for the month names, weekday names and day labels; it decides the language screen readers hear.",
    "Use `unavailable` on `RangeCalendarGrid` for days that can't start or end a range, and `min` and `max` on the kit's props for days that can't be reached at all.",
    "Keep the same `RangeCalendarRoot` mounted when the month changes, so focus stays in the calendar.",
    "Inside a card or popover that already has a border, pass `variant: \"ghost\"` to the root.",
    "With `months: 2` in the props, draw a `RangeCalendarGrid` for each of `rangeCalendar.months`, passing it as `month`: under a `RangeCalendarHeader` for the first and a `CalendarHeading` for the others, so there is one pair of month buttons.",
    "Don't use `Calendar`'s parts directly for a range: `RangeCalendarGrid` adds the range's look."
  ],
  related: ["calendar", "date-picker", "date-field", "popover"]
} satisfies Doc
