import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Any form control that needs a visible label, a hint under it or an error message, such as a text input, a select or a switch.",
    "Showing a validation error so that it's read out with the control, without writing ids by hand.",
    "A control made of several focusable parts that share one name and one error, such as a range slider or a one-time code, with `field.group` and `FieldLegend`.",
    "A setting row with the label and hint on the left and a switch on the right, with `orientation: \"horizontal\"`."
  ],
  whenNotToUse: [
    { text: "Several fields under one heading, each with its own label and error, such as an address.", instead: "fieldset" },
    { text: "Handling a whole form's submission and status.", instead: "form" },
    { text: "A search box in a toolbar that needs no label text on screen. Give the input an `aria-label` instead.", instead: "search-input" }
  ],
  usage: `
import { Field } from "effect/ui/kit"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"

// In the model: \`username: Schema.String\`.
// In the messages: \`UsernameTyped: { value: Schema.String }\`.
// \`error\` is worked out from the model in the view: a string, or undefined when valid.
Field(h, {
  props: { invalid: error !== undefined, described: true, filled: model.username !== "" },
  view: (field) =>
    FieldRoot(h, field).children(
      FieldLabel(h, field).children("Username"),
      Input(h, {
        element: field.control(h.input),
        props: { value: model.username },
        onUpdate: ({ value }) => Msg.UsernameTyped({ value })
      }).attrs({ name: "username", autocomplete: "username" }),
      FieldDescription(h, field).children("Letters, numbers and hyphens."),
      FieldError(h, field)?.children(error ?? "")
    )
})`,
  keyboard: [],
  accessibility: [
    "A field takes no keys of its own. The control inside keeps its own keyboard.",
    "`FieldLabel` is a `<label>` whose `for` points at the control, so pressing the label focuses the control and a screen reader reads it as the control's name.",
    "With `described: true`, the control's `aria-describedby` points at `FieldDescription`, so the hint is read after the name. While the field is invalid it also points at `FieldError`.",
    "While `invalid` is true and the field is enabled, the control gets `aria-invalid=\"true\"` and `FieldError` is drawn with `role=\"alert\"`, so the message is read out as it appears.",
    "An invalid field's label and control turn the destructive colour, but the error message says what's wrong in words, so it doesn't rely on colour.",
    "In a group, `FieldLegend` names the group with `aria-labelledby`, and each member still needs its own name, such as an `aria-label` of \"Lowest price\".",
    "A disabled field disables its control and dims the label and description to 50%."
  ],
  motion: "Nothing moves.",
  responsive: "A vertical field stacks label, control, hint and error, and fills its container's width. A horizontal field puts `FieldContent` on one side and the control on the other with a 16px gap; on a narrow screen the text wraps and the control keeps its size. If the control is wide, such as a text input, keep the field vertical.",
  aiNotes: [
    "Pass the control through a part: `field.control(h.input)` for one control, `field.group` and `field.member` for several, or `field.focusWithin` and `field.member` for a control with a popup.",
    "Pass `described: true` whenever you draw `FieldDescription`. Without it, drawing the description fails the render.",
    "Draw `FieldError` in every field that can be invalid, and chain `?.children(...)`: it's `undefined` while the field is valid or disabled.",
    "Validate in `update` or the view, and pass the outcome as `invalid`. The field doesn't validate anything itself.",
    "A view with more than one field gives each a `key`.",
    "Don't draw `FieldLabel` in a field drawn with `focusWithin`: the control's own label names it.",
    "Put a horizontal field's label and description inside `FieldContent`, so they stay in one column."
  ],
  related: ["fieldset", "form", "input", "textarea", "select", "switch"],
  options: {
    FieldRoot: {
      orientation: "`vertical`, the default, stacks the label, the control and the text under it. `horizontal` puts a `FieldContent` at the start and a small control, such as a switch, at the end."
    }
  }
} satisfies Doc
