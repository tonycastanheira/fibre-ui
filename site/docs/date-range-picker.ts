import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A report filter for a span of days, such as \"Assigned between\" or \"Completed in\", where most people want a common range in one press.",
    "A range that people may type, pick on a calendar, or take from a preset, and that should only change once they are sure.",
    "A range that must fall between a `min` and a `max`, such as no later than today."
  ],
  whenNotToUse: [
    { text: "A single date.", instead: "date-picker" },
    { text: "A range picked on a calendar that stays open on the page.", instead: "range-calendar" },
    { text: "A date people know by heart, such as a date of birth.", instead: "date-field" }
  ],
  usage: `
import { DateRangePicker } from "#ui/date-range-picker"

// In the model: \`assigned: Schema.NullOr(Schema.Struct({ start: Schema.Date, end: Schema.Date }))\`.
// In the messages: \`Filtered: { start: Schema.Date, end: Schema.Date }\`.
DateRangePicker(h, {
  id: "assigned",
  label: "Assigned between",
  ...(model.assigned === null ? {} : { value: model.assigned }),
  onChange: ({ start, end }) => Msg.Filtered({ start, end })
})`,
  keyboard: [
    { keys: ["Enter", "Space"], action: "On the button, opens the popover. On a preset, fills in its range. On a day, the first press sets the first day and the second the last. On Apply, sets the range and closes." },
    { keys: ["Tab", "Shift+Tab"], action: "Moves through the presets, the calendar, the two date fields, Cancel and Apply." },
    { keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"], action: "In the calendar, moves a day or a week." },
    { keys: ["PageUp", "PageDown"], action: "In the calendar, moves a month." },
    { keys: ["Enter"], action: "In a date field, reads the typed date. A day outside `min` and `max` is ignored." },
    { keys: ["Escape"], action: "Closes the popover without changing the range, as Cancel does. With a first day picked in the calendar, the first Escape drops it." }
  ],
  accessibility: [
    "The button's name is the picker's `label` and the range it shows, such as \"Assigned between: 1–30 Nov 2026\", so a screen reader hears what the range is for and what it is.",
    "The popover is a non-modal dialog named by `label`. Focus moves into it as it opens and back to the button as it closes.",
    "The presets are a group named \"Quick ranges\". Each is a toggle button whose `aria-pressed` says whether the chosen range matches it; a tick shows the same, so the state is not shown by colour alone.",
    "Each date field has a visible label, \"Start date\" and \"End date\", and a placeholder in the locale's order, such as `dd/mm/yyyy`.",
    "Apply stays focusable with `aria-disabled` until both ends are set, so a screen reader still finds it.",
    "The calendar's month heading is a polite live region, so moving to another month reads its name out. Days outside `min` and `max` are disabled and struck through."
  ],
  motion: "The popover fades and grows from the button over the theme's fast duration, and buttons change colour on hover. With `prefers-reduced-motion: reduce`, all of it is instant.",
  responsive: "From 640px wide the presets sit in a column beside two months of calendar. Narrower, the presets wrap in a row above a single month, and the popover never grows wider than the screen. Every button is at least 28px tall for touch.",
  aiNotes: [
    "Pass the applied range as `value` and store what `onChange` sends. The picker keeps the popover's state itself, so don't track whether it is open.",
    "Give every picker on a page its own `id` and a `label` that says what the range is for.",
    "The presets default to last 7 days, last 30 days, this month, last month and this year, counted from `now`. Pass `now` in tests so the ranges don't move with the clock. Pass `presets: []` for none.",
    "A preset that starts before `min` or ends after `max` is disabled rather than cut to fit, so it never fills in fewer days than its name says.",
    "For another language, pass `locale` (such as `\"pt-BR\"`) for the dates and `labels` for every word, the default presets' names included.",
    "Values are `Date`s, but only their day in the browser's time zone counts. The range sent includes both its first and its last day."
  ],
  related: ["range-calendar", "date-picker", "date-field", "popover", "calendar"]
} satisfies Doc
