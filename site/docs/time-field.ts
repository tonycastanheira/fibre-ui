import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A time of day typed as text, such as when a shift starts or a reminder goes off.",
    "A time shown in the reader's own format, 12-hour or 24-hour, from the locale.",
    "A time submitted with a form as `HH:mm`, the same as a native time input."
  ],
  whenNotToUse: [
    { text: "A calendar date.", instead: "date-field" },
    { text: "A date picked from a month.", instead: "date-picker" },
    { text: "A length of time, such as 90 minutes.", instead: "number-field" },
    { text: "A handful of fixed slots, such as 9:00, 9:30 and 10:00.", instead: "select" }
  ],
  usage: `
import { Field, TimeField, TimeOfDay } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { TimeFieldInput } from "#ui/time-field"

// In the model: \`start: Schema.NullOr(TimeOfDay)\`, such as \`TimeOfDay.make("07:30")\`.
// In the messages: \`StartCommitted: { time: Schema.NullOr(TimeOfDay) }\`.
Field(h, {
  view: (field) =>
    TimeField(h, {
      props: { value: model.start, disabled: field.disabled },
      onEmit: { Committed: ({ time }) => Msg.StartCommitted({ time }) },
      view: (timeField) =>
        FieldRoot(h, field).children(
          FieldLabel(h, field).children("Shift starts"),
          TimeFieldInput(h, timeField, { element: field.control(h.input) })
        )
    })
})`,
  keyboard: [
    { keys: ["Enter"], action: "Commits the typed time. Text that isn't a time stays in the input so it can be fixed. Leaving the field commits too, or puts back the last time if the text isn't one." }
  ],
  accessibility: [
    "It's a native text input: the browser handles typing, selection and Tab. The only key it adds is `Enter`.",
    "Its placeholder shows the locale's pattern, such as `hh:mm am`, so people know the format before they type. The placeholder isn't a name.",
    "Name it with a `Field` and `FieldLabel`, a `<label for>`, or an `aria-label`.",
    "It accepts the locale's separators and am and pm in any case, and also 24-hour `H:mm`, so \"14:30\" works in a 12-hour locale.",
    "The time field never writes `aria-invalid`. For a rule such as opening hours, check it in `update` and pass `invalid` to the `Field`: the input then gets a red border and `aria-invalid`, and `FieldError` says what's wrong in words.",
    "Read-only and disabled inputs get a muted background; disabled ones are also dimmed to 60%."
  ],
  motion: "The border and focus ring change over 150ms. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes the change instant.",
  responsive: "The input is 128px wide and 34px tall by default, 104px by 28px at `size: \"sm\"` and 152px by 40px at `lg`; set another width with `class`. The text is 12px to 14px, under 16px, so iOS Safari zooms the page when it takes focus.",
  aiNotes: [
    "`value` is required: a `TimeOfDay` or `null`. Store what `Committed` carries; it fires on `Enter` or when the field loses focus, not on every key.",
    "Build a time with `TimeOfDay.make(\"09:30\")`, never a plain string cast to it.",
    "Inside a `Field`, pass `element: field.control(h.input)` and `disabled: field.disabled`.",
    "Pass `name` in the kit's props to submit the time in a form. A hidden input sends it as `HH:mm`, or `HH:mm:ss` with seconds.",
    "Set `hourCycle` only when the time must show in a format other than the locale's. Set `seconds: true` to accept seconds; otherwise text with seconds is rejected.",
    "Pass `locale` when the page renders on a server, so the server and browser agree on the format."
  ],
  related: ["date-field", "date-picker", "field", "input", "number-field"],
  options: {
    TimeFieldInput: {
      size: "The input's size: `sm` is 104px by 28px, `default` 128px by 34px, `lg` 152px by 40px.",
      element: "The `<input>` to draw on, such as `field.control(h.input)` inside a `Field`. `h.input` by default."
    }
  }
} satisfies Doc
