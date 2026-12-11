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
// \`today: Schema.DateTimeUtc\` (from \`DateTime.nowInCurrentZone\`, so it's the local day).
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
    "The selected day is filled with the brand colour. Today has a soft background and bold text, so it doesn't depend on colour alone.",
    "An `unavailable` day is struck through and has `aria-disabled=\"true\"`: it stays focusable so people can hear why it's skipped. Days before `min` or after `max` are disabled and skipped entirely.",
    "Days outside the shown month are drawn in the muted text colour. effectcn fades them to 55% opacity, which falls below 4.5:1, so `fibre-ui/tailwind.css` keeps them at full strength: import it, or override the style yourself."
  ],
  motion: "The day and month buttons change background over 150ms on hover. Moving between months has no animation. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the colour change instant.",
  responsive: "The grid is a fixed seven columns of 32px days, about 250px wide with the card's padding, so it fits a 320px screen. Each day is a 32px square and the month buttons 28px, which work by touch. It doesn't stretch to fill a wider column. To show two months, draw a grid for each with `month`, side by side on a wide screen and stacked on a narrow one.",
  aiNotes: [
    "`value`, `month` and `today` are required, and all three live in your model. Update `month` from `RequestedMonth`; the calendar never changes month by itself.",
    "Take `today` from `DateTime.nowInCurrentZone`. A UTC \"now\" gives the wrong day for people west or east of UTC near midnight.",
    "Every date the calendar emits is a `DateTime.Utc` at midnight UTC. Store it as it is; don't convert it to local time.",
    "Pass `months: 2` to show two months, then draw a `CalendarHeading` and a `CalendarGrid` for each of `calendar.months` with `month`. Without `month`, the parts draw only the first.",
    "Use `unavailable` for days that are shown but can't be picked, and the kit's `min` and `max` props for the range that exists at all.",
    "Keep the `CalendarRoot` element mounted when the month changes, so focus can move to the new month."
  ],
  related: ["date-picker", "date-field", "range-calendar", "time-field", "calendar-heatmap"],
  options: {
    CalendarRoot: {
      variant: "`card`, the default, draws a border, a background and a shadow. `ghost` draws none, for a calendar inside a popup or another card."
    },
    CalendarHeading: {
      month: "Which of `calendar.months` to name. The first, by default."
    },
    CalendarHeader: {
      month: "Which of `calendar.months` the title names. The first, by default."
    },
    CalendarGrid: {
      month: "Which of `calendar.months` to draw. The first, by default.",
      unavailable: "Returns `true` for a day that can't be picked. It is struck through and can't be picked, but stays focusable and the arrow keys still stop on it.",
      dayClass: "Replaces the classes of every day button, as `#ui/range-calendar` does."
    }
  }
} satisfies Doc
