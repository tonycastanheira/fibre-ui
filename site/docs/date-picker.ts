import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A date field in a form where some people type the date and others want to see a month to pick from, such as an appointment or a due date.",
    "A date in the near future or past, where the day of the week matters.",
    "A date that must fall between a `min` and a `max`, with the calendar showing which days are out of range."
  ],
  whenNotToUse: [
    { text: "A date people know by heart, such as a date of birth. A calendar adds nothing.", instead: "date-field" },
    { text: "A calendar that stays open on the page.", instead: "calendar" },
    { text: "A start and an end date.", instead: "range-calendar" },
    { text: "A time of day.", instead: "time-field" }
  ],
  usage: `
import { DatePicker } from "effect/ui/kit"
import {
  DatePickerCalendar,
  DatePickerControl,
  DatePickerInput,
  DatePickerPopup,
  DatePickerTrigger
} from "#ui/date-picker"

// In the model: \`date: Schema.NullOr(Schema.DateTimeUtc)\`, \`month: Schema.DateTimeUtc\`,
// \`today: Schema.DateTimeUtc\`, \`open: Schema.Boolean\`.
// In the messages: \`Picked: { date: Schema.NullOr(Schema.DateTimeUtc) }\`, \`Opened: { open: Schema.Boolean }\`,
// \`Moved: { month: Schema.DateTimeUtc }\`.
h.div.class("grid gap-1.5").children(
  h.label.attr("for", "due-date").children("Due date"),
  DatePicker(h, {
    props: { value: model.date, open: model.open, month: model.month, today: model.today },
    onEmit: {
      Picked: ({ date }) => Msg.Picked({ date }),
      RequestedOpen: () => Msg.Opened({ open: true }),
      RequestedClose: () => Msg.Opened({ open: false }),
      RequestedMonth: ({ month }) => Msg.Moved({ month })
    },
    view: (datePicker) =>
      DatePickerControl(h).children(
        DatePickerInput(h, datePicker, { element: h.input.attr("id", "due-date") }),
        DatePickerTrigger(h, datePicker).attr("aria-label", "Choose the due date"),
        DatePickerPopup(h, datePicker).attr("aria-label", "Due date").children(DatePickerCalendar(h, datePicker))
      )
  })
)`,
  keyboard: [
    { keys: ["Enter"], action: "In the input, commits the typed date. Text that isn't a date stays in the input. On the trigger, opens or closes the calendar; `Space` does the same." },
    { keys: ["Tab"], action: "Moves from the input to the trigger, and into the calendar while it's open. Moving focus out of the picker asks it to close." },
    { keys: ["ArrowLeft"], action: "In the calendar, moves a day back; `ArrowRight` moves a day on. `ArrowUp` and `ArrowDown` move a week. In a right-to-left layout left and right swap." },
    { keys: ["Home"], action: "In the calendar, moves to the start of the week. `End` moves to the end of the week." },
    { keys: ["PageUp"], action: "In the calendar, moves a month back; `PageDown` moves a month on. With `Shift`, they move a year." },
    { keys: ["Escape"], action: "Asks to close the calendar. Focus goes back to the trigger." }
  ],
  accessibility: [
    "The input is a text field that shows the locale's pattern, such as `dd/mm/yyyy`, as its placeholder. The placeholder isn't a name: label the input with a `<label for>`, an `aria-label` or a `Field`.",
    "The trigger has `aria-haspopup=\"dialog\"` and `aria-expanded`. Its fallback name is \"Choose date\", in English; chain an `aria-label` that names the field, such as \"Choose the due date\".",
    "The popup has `role=\"dialog\"`. Name it with `.attr(\"aria-label\", ...)`. It isn't modal: the page stays usable, and pressing outside or tabbing away closes it.",
    "Opening the calendar moves focus to a day in it. Each day is read with its full date, and the month heading is announced as it changes. See `calendar` for the grid's details.",
    "Picking a day closes the popup and puts the date in the input. Focus goes back to the trigger.",
    "The picker doesn't write `aria-invalid`. Use a `Field` to mark the input invalid and point it at the error message; the input then gets a red border, and the message says what's wrong in words."
  ],
  motion: "The calendar fades in and grows from 97% to full size as it opens, over the theme's fast duration. It closes without a transition. The trigger's background changes on hover. With `prefers-reduced-motion: reduce`, the calendar just appears and the colour change is instant.",
  responsive: "The input and its trigger are 176px wide by default; set the width on `DatePickerControl` with `class`. The calendar opens 4px below the input, lined up with its start edge, or above it when there's no room below, and is about 250px wide, so it fits a 320px screen. The trigger is 26px square, and the days 32px, which work by touch. On a phone, many people find typing quicker than paging through months, so the input stays usable on its own.",
  aiNotes: [
    "Pass the kit's `locale`, such as \"pt-BR\", for the order of the parts and the month and day names. Translate the rest with `labels` on `DatePickerInput`, `DatePickerTrigger` and `DatePickerCalendar` (`datePickerLabels` holds the English): the placeholder's letters and the buttons' names.",
    "`value`, `open`, `month` and `today` are required and all live in your model. Handle `Picked`, `RequestedOpen`, `RequestedClose` and `RequestedMonth`, or the picker can't open, close or change month.",
    "`Picked` carries `date: null` when the input is cleared, so store a nullable date.",
    "Take `today` from the local day, such as `DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))` in `init`, or `DateTime.nowInCurrentZone` in an Effect. A UTC \"now\" gives the wrong day for people west or east of UTC near midnight.",
    "Label the input yourself. The trigger and the popup each need an `aria-label` too.",
    "Inside a `Field`, wrap the control with `field.focusWithin(DatePickerControl(h))` and pass `element: field.member(h.input)` to `DatePickerInput`, so moving between the input and the calendar doesn't mark the field as touched.",
    "Use `min` and `max` on the kit's props for the dates that exist, and `unavailable` on `DatePickerCalendar` for days that are shown but can't be picked."
  ],
  related: ["date-field", "calendar", "range-calendar", "time-field", "field"]
} satisfies Doc
