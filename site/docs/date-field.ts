import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Typing a date that people know without looking at a calendar, such as a date of birth.",
    "A date in a form where typing is quicker than clicking through months, such as a date years away.",
    "A compact date input in a table or a filter bar, where a calendar popup would be too much."
  ],
  whenNotToUse: [
    { text: "Picking a date near today, where seeing the week or month helps.", instead: "date-picker" },
    { text: "A start and an end date together.", instead: "range-calendar" },
    { text: "A time of day.", instead: "time-field" },
    { text: "A free-text answer that only sometimes contains a date.", instead: "input" }
  ],
  usage: `
import { DateField, Field } from "effect/ui/kit"
import { DateFieldInput } from "#ui/date-field"
import { FieldLabel, FieldRoot } from "#ui/field"

// In the model: \`birthday: Schema.NullOr(Schema.DateTimeUtc)\`.
// In the messages: \`CommittedBirthday: { date: Schema.NullOr(Schema.DateTimeUtc) }\`.
Field(h, {
  view: (field) =>
    DateField(h, {
      props: { value: model.birthday, locale: "en-GB", disabled: field.disabled },
      onEmit: { Committed: ({ date }) => Msg.CommittedBirthday({ date }) },
      view: (dateField) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Date of birth"),
          DateFieldInput(h, dateField, { element: field.control(h.input) })
        )
    })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus into the input. Leaving it commits the typed date; text that isn't a date reverts to the stored value." },
    { keys: ["Enter"], action: "Commits the typed date. Text that isn't a date stays in the input so it can be corrected. Ignored with a modifier key held or while an input method is composing." }
  ],
  accessibility: [
    "It is a native text `input`, so a screen reader says its label, \"edit text\", and the date it holds.",
    "It has no label of its own. Draw it on a `Field`'s control with a `FieldLabel`, as in the example, or point a `<label>` at it, or give it an `aria-label`.",
    "The placeholder shows the locale's pattern, such as `dd/mm/yyyy`, but a placeholder disappears once typing starts and isn't a label. For a date people may get wrong, also put the pattern in a `FieldDescription`.",
    "The field never writes `aria-invalid` itself. A `Field` with `invalid` sets it and `data-invalid`, which turns the border red; also show an error message, so the state doesn't rely on colour.",
    "Disabled fills the background with the muted colour and dims the input to 60%; read-only fills it too but stays focusable and selectable.",
    "Focus draws the theme's solid 2px ring outline around the input."
  ],
  motion: "The border colour changes on hover over the theme's fast duration. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "It has a fixed width: 176px by default, 144px at `size: \"sm\"` and 208px at `\"lg\"`. Pass `class: \"w-full\"` to fill a narrow column. It is 34px tall by default, 28px at `sm` and 40px at `lg`. It is a `type=\"text\"` input, so a phone shows its full text keyboard and people type the separators too.",
  aiNotes: [
    "Pass the kit's `locale`, such as \"pt-BR\", for the order of the parts. Translate the placeholder's letters with `DateFieldInput`'s `labels` (`dateFieldLabels` holds the English `dd`, `mm` and `yyyy`); Portuguese writes the year `aaaa`.",
    "`value` is required and controlled: a `DateTime` or `null`. Store the `date` from `Committed`, a `DateTime.Utc` at midnight, or `null` when cleared.",
    "It commits on blur or `Enter`, not on each key. There is no message while typing.",
    "Pass `locale` when rendering on a server, or the server's locale may format the date differently from the browser's.",
    "Inside a `Field`, pass `element: field.control(h.input)` and `disabled: field.disabled`.",
    "Set `name` in `props` to submit it with a form: a hidden input carries it as `YYYY-MM-DD`.",
    "Compare a committed date with today's local day, `DateTime.removeTime(DateTime.setZone(DateTime.nowUnsafe(), DateTime.zoneMakeLocal()))`, not with the time now: the date is midnight UTC, so a UTC comparison can be a day off near midnight."
  ],
  related: ["date-picker", "time-field", "field", "calendar"]
} satisfies Doc
