import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Picking one option from a list of about six to twenty, where showing them all would take too much room.",
    "A form field whose options are known in advance, such as a country, a ward or a time zone.",
    "Picking several options from a short list, with `multiple`, where a checkbox list would be too long."
  ],
  whenNotToUse: [
    { text: "A long list people would rather search than scroll.", instead: "combobox" },
    { text: "Two to five options people should see at once.", instead: "radio-group" },
    { text: "A view switch that takes effect at once.", instead: "segmented-control" },
    { text: "A list of commands or actions, not values.", instead: "menu" },
    { text: "Free text with suggestions.", instead: "autocomplete" }
  ],
  usage: `
import { Select } from "effect/ui/kit"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "#ui/select"

// In the model: \`open: Schema.Boolean\`, \`ward: Schema.NullOr(Schema.String)\`.
// In the messages: \`Opened: {}\`, \`Closed: {}\`, \`Picked: { value: Schema.NullOr(Schema.String) }\`.
const wards = [
  { value: "cardiology", label: "Cardiology" },
  { value: "maternity", label: "Maternity" }
]
Select(h, {
  props: { open: model.open, value: model.ward, items: wards, placeholder: "Choose a ward" },
  onEmit: {
    RequestedOpen: () => Msg.Opened(),
    RequestedClose: () => Msg.Closed(),
    Picked: ({ value }) => Msg.Picked({ value: typeof value === "string" ? value : null }),
    Settled: () => undefined
  },
  view: (select) =>
    h.div.children(
      SelectLabel(h, select).children("Ward"),
      SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
      SelectPositioner(h, select).children(
        SelectPopup(h, select).children(
          ...wards.map(({ value, label }) =>
            SelectItem(h, select, { value }).children(
              SelectItemText(h, select).children(label),
              SelectItemIndicator(h, select, { value })
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Enter"], action: "On the trigger, opens the list with focus on the picked option, or the first. In the list, picks the focused option. `Space` does the same in both." },
    { keys: ["ArrowDown"], action: "On the trigger, opens the list on the picked option, or the first. In the list, moves to the next option." },
    { keys: ["ArrowUp"], action: "On the trigger, opens the list on the picked option, or the last. In the list, moves to the previous option." },
    { keys: ["Home"], action: "In the list, moves to the first option. `End` moves to the last." },
    { keys: ["A–Z"], action: "On the closed trigger, picks the next option whose label starts with the letter, without opening. In the list, moves to the next option that starts with what's typed, skipping disabled ones." },
    { keys: ["Escape"], action: "Closes the list without changing the value." },
    { keys: ["Shift+Tab"], action: "In the list, closes it and returns focus to the trigger." }
  ],
  accessibility: [
    "The trigger is a `button` with `role=\"combobox\"`, `aria-haspopup=\"listbox\"` and `aria-expanded`, named by `SelectLabel`. A screen reader says \"Ward, combo box, Cardiology, collapsed\".",
    "The list is a `listbox` named by the same label, and each option has `role=\"option\"` and `aria-selected`.",
    "When it opens, focus moves into the list, to the picked option. When it closes, focus goes back to the trigger.",
    "It is modal by default: while open the page doesn't scroll, a press outside only closes the list, and screen readers see only the trigger and the list. A visually hidden Dismiss button lets screen-reader users close it.",
    "The picked option has a tick and medium-weight text, and the focused one a background, so neither depends on colour alone. With `multiple`, use `SelectItemCheckbox` for a box that fills and shows a tick.",
    "Draw `SelectLabel`: it names the trigger and the list, and a click on it focuses the trigger. Without a visible label, chain an `aria-label` on the trigger.",
    "With `name`, `required` or `autoComplete`, a hidden input holds the value, so the browser submits it, autofills it and blocks an empty required select."
  ],
  motion: "The list fades in and out over 150ms. Placed next to the trigger, it also grows from 95% of its size, from the trigger's side. The trigger's and options' colours change over 150ms. With `prefers-reduced-motion: reduce`, Fibre's base styles make every change instant.",
  responsive: "By default the list opens over the trigger, with the picked option over the trigger's text. Opened by touch, or with no room near the top or bottom of the screen, it opens below the trigger instead, up to 320px tall and as wide as the trigger or wider. Resizing the window closes a list that covers the trigger. The trigger is 34px tall by default, 28px at `size: \"sm\"` and 40px at `lg`; on touch screens prefer `default` or `lg`.",
  aiNotes: [
    "The kit's `open` and `items` props are required. Store what `RequestedOpen`, `RequestedClose` and `Picked` ask for; the select changes nothing on its own.",
    "List every option in `items`, with its `value` and `label`, in the order they're drawn. Draw a `SelectItem` for each, with the same `value`.",
    "`Picked` gives the whole new value: a string, or an array with `multiple`. Narrow it before storing.",
    "Put `SelectPopup` inside `SelectPositioner`, and both inside the kit's `view`. The positioner is in the top layer, so it needs no portal.",
    "Pass the same `size` to `SelectTrigger` and `SelectPopup`.",
    "For a long list with scroll arrows, put the items in `SelectList` and add `SelectScrollUpArrow` and `SelectScrollDownArrow` around it.",
    "Don't use it for navigation or actions. Picking an option should only set a value."
  ],
  related: ["combobox", "radio-group", "autocomplete", "menu"],
  options: {
    SelectTrigger: {
      size: "The trigger's height, text and least width: `sm` (28px tall), `default` (34px) or `lg` (40px). `default` when left out."
    },
    SelectPopup: {
      size: "The options' text size and height, to match the trigger: `sm`, `default` or `lg`. `default` when left out."
    },
    SelectItem: {
      value: "The `value` of this option's entry in the kit's `items`. Required."
    },
    SelectItemIndicator: {
      value: "The same `value` as the option it sits in. The tick shows only while that option is picked."
    },
    SelectGroup: {
      group: "The `group` of the items inside, as set on their entries in `items`. It also keys the group."
    },
    SelectGroupLabel: {
      group: "The same `group` as the `SelectGroup` it labels."
    },
    SelectSeparator: {
      key: "A key for the separator, when a list has more than one."
    }
  }
} satisfies Doc
