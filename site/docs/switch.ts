import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Turning one setting on or off where the change takes effect at once, such as notifications or Wi-Fi.",
    "A list of settings, each with its own switch, such as on a settings page.",
    "A setting row with a label and a hint on one side and the switch on the other."
  ],
  whenNotToUse: [
    { text: "A yes or no in a form that is submitted later, such as agreeing to terms.", instead: "checkbox" },
    { text: "A button that stays pressed, such as Bold in a toolbar.", instead: "toggle" },
    { text: "Choosing between two named options, such as Monthly and Yearly.", instead: "segmented-control" },
    { text: "Picking several items from a list.", instead: "checkbox-group" }
  ],
  usage: `
import { Switch, SwitchLabel } from "#ui/switch"

// In the model: \`wifi: Schema.Boolean\`.
// In the messages: \`WifiToggled: { checked: Schema.Boolean }\`.
SwitchLabel(h).children(
  Switch(h, {
    props: { checked: model.wifi, name: "wifi" },
    onToggle: ({ checked }) => Msg.WifiToggled({ checked })
  }),
  "Wi-Fi"
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the switch." },
    { keys: ["Space"], action: "Turns it on or off. `Enter` does the same. The switch is a native button, so these come from the browser." }
  ],
  accessibility: [
    "It's a `<button role=\"switch\">` with `aria-checked`, so a screen reader says \"Wi-Fi, switch, off\" and then \"on\".",
    "It has no name of its own. Wrap it in a `SwitchLabel` with the text, or point a `<label for>` at an `id` chained on it. A press on the label turns it on or off too.",
    "Keep the label the same in both states, such as \"Wi-Fi\", not \"Turn Wi-Fi on\". The state is read from `aria-checked`.",
    "On and off differ by the thumb's position as well as the track's colour, so the state doesn't rely on colour alone.",
    "A disabled switch is dimmed to 50%, and a `SwitchLabel` around it turns muted and shows a not-allowed cursor. Say why it's disabled in nearby text.",
    "A `required` switch that is off blocks its form from submitting, as a required checkbox does.",
    "In a right-to-left layout the thumb isn't mirrored: check the switch there before you ship it."
  ],
  motion: "The track's colour changes and the thumb slides across over 150ms. With `prefers-reduced-motion: reduce`, `fibre-ui/tailwind.css` makes both instant.",
  responsive: "The switch is 32px by 18px by default, 26px by 14px at `size: \"sm\"` and 42px by 24px at `lg`. That's small for a finger, so wrap it in a `SwitchLabel`: the label's text is part of the target. On touch screens, prefer the default or `lg`.",
  aiNotes: [
    "`props.checked` is required and lives in your model. Store what `onToggle` reports.",
    "Name it: wrap it in `SwitchLabel`, or chain an `id` for a `<label for>`, or an `aria-label`.",
    "`Switch` takes no `element`, so it can't be a `Field`'s control. In a settings row, chain an `id` on it and point a `<label for>` at it.",
    "Pass `name` in `props` to submit it in a form. It submits `on` while checked unless you set `value`, and nothing while off unless you set `uncheckedValue`.",
    "Use a switch only when the change applies at once. In a form with a Save button, use a `checkbox`."
  ],
  related: ["checkbox", "toggle", "field", "segmented-control", "settings-section"],
  options: {
    Switch: {
      size: "The size: `sm` is 26px by 14px, `default` 32px by 18px, `lg` 42px by 24px.",
      props: "`checked`, which lives in your model, and `disabled`, `readOnly`, `required`, `name`, `value` and `uncheckedValue`.",
      onToggle: "The message to send with the new `checked` when the switch is pressed."
    }
  }
} satisfies Doc
