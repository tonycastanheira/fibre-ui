import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking one day where seeing the month helps, such as a booking date next to which days are free.",
    "A calendar that stays on the page, such as a sidebar that filters a list by day.",
    "Showing which days can't be picked, with `unavailable`, while still letting people move through them."
  ],
  whenNotToUse: [
    { text: "A date field in a form, where most people type the date or pick it from a popup.", instead: "date-picker" },
    { text: "A date people know by heart, such as a date of birth. Typing is faster than paging back decades.", instead: "date-field" },
    { text: "Picking a start and an end date.", instead: "range-calendar" },
    { text: "Showing activity per day over a year.", instead: "calendar-heatmap" }
  ],
  usage: `
import { Calendar } from "effect/ui/kit"
import { CalendarGrid, CalendarHeader, CalendarRoot } from "#ui/calendar"

// In the model: \`date: Schema.NullOr(Schema.DateTimeUtc)\`, \`month: Schema.DateTimeUtc\`,
// \`today: Schema.DateTimeUtc\`, the local day: \`DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))\`.
// In the messages: \`Picked: { date: Schema.DateTimeUtc }\`, \`Moved: { month: Schema.DateTimeUtc }\`.
Calendar(h, {
  props: { value: model.date, month: model.month, today: model.today },
  onEmit: {
    Picked: ({ date }) => Msg.Picked({ date }),
    RequestedMonth: ({ month }) => Msg.Moved({ month })
  },
  view: (calendar) =>
    CalendarRoot(h, calendar).children(
      CalendarHeader(h, calendar),
      CalendarGrid(h, calendar)
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the previous and next month buttons, then to a single day in the grid. The other days are not Tab stops, so the grid is one stop." },
    { keys: ["ArrowLeft"], action: "Moves to the day before. `ArrowRight` moves to the day after. In a right-to-left layout the two swap." },
    { keys: ["ArrowUp"], action: "Moves to the same day a week earlier. `ArrowDown` moves a week later." },
    { keys: ["Home"], action: "Moves to the start of the week. `End` moves to the end of the week." },
    { keys: ["PageUp"], action: "Moves to the same day a month earlier. `PageDown` moves a month later." },
    { keys: ["Shift+PageUp"], action: "Moves to the same day a year earlier. `Shift+PageDown` moves a year later." },
    { keys: ["Enter"], action: "Picks the focused day. `Space` does the same. An unavailable day picks nothing." }
  ],
  accessibility: [
    "The grid is a `role=\"grid\"` table labelled by the month heading. Each day is a button named by its full date in the locale, such as \"Thursday, 11 December 2026\", so a screen reader doesn't just read \"11\".",
    "The selected day's cell has `aria-selected=\"true\"`, and today's button has `aria-current=\"date\"`.",
    "The month heading is an `aria-live=\"polite\"` region, so moving to another month reads its name out. Keep `CalendarHeading` in the tree; hide it with `class: \"sr-only\"` rather than leaving it out.",
    "The previous and next buttons hold only an icon. Without a name of your own they are called \"Previous month\" and \"Next month\" in English; chain an `aria-label` for another language.",
    "The selected day is filled with the brand colour and set in bold. Today has heavier text and a small dot under its number, so neither state rests on colour alone.",
    "An `unavailable` day is struck through and has `aria-disabled=\"true\"`: it stays focusable so people can hear why it's skipped. Days before `min` or after `max` are disabled and skipped entirely.",
    "Days outside the shown month are drawn in the full muted text colour, which meets 4.5:1. They are not faded, so they stay readable without any help from the stylesheet. One that is disabled, such as a day before `min`, fades like the month's own disabled days."
  ],
  motion: "The day and month buttons change colour on hover over the theme's fast duration. Moving between months has no animation. With `prefers-reduced-motion: reduce`, the colour change is instant.",
  responsive: "The grid is a fixed seven columns of 32px days, about 250px wide with the card's padding, so it fits a 320px screen. Each day is a 32px square and the month buttons 28px, which work by touch. It doesn't stretch to fill a wider column. To show two months, draw a grid for each with `month` in a wrapping row: they sit side by side where there is room for both and stack where there isn't, with the month buttons staying beside the first.",
  aiNotes: [
    "Pass `labels` to `CalendarHeader` (or `CalendarPrevious` and `CalendarNext`) to translate the buttons' names, starting from `calendarLabels`. Pass `locale` to the kit `Calendar`'s props for the month's name, the weekdays and each day's date, and the same `locale` to `CalendarGrid` for the day numbers.",
    "`value`, `month` and `today` are required, and all three live in your model. Update `month` from `RequestedMonth`; the calendar never changes month by itself.",
    "Take `today` from the local day, such as `DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))` in `init`, or `DateTime.nowInCurrentZone` in an Effect. A UTC \"now\" gives the wrong day for people west or east of UTC near midnight.",
    "Every date the calendar emits is a `DateTime.Utc` at midnight UTC. Store it as it is; don't convert it to local time.",
    "Pass `months: 2` to show two months, then draw a `CalendarGrid` for each of `calendar.months` with `month`: under a `CalendarHeader` for the first and a `CalendarHeading` for the others, in a `flex flex-wrap items-start` row, as the Two months example does. Without `month`, the parts draw only the first.",
    "Use `unavailable` for days that are shown but can't be picked, and the kit's `min` and `max` props for the range that exists at all.",
    "Keep the `CalendarRoot` element mounted when the month changes, so focus can move to the new month.",
    "`variant: \"card\"`, the default, draws a hairline border and padding; inside a popup or another card pass `variant: \"ghost\"`.",
    "`dayClass` on `CalendarGrid` replaces only the selected-day style; the size, today, outside-month and unavailable styles stay."
  ],
  related: ["date-picker", "date-field", "range-calendar", "time-field", "calendar-heatmap"]
} satisfies Doc
