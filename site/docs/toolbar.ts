import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A row of controls that act on one thing, such as formatting buttons above a text editor.",
    "A bar mixing buttons, toggles, a menu and a search input, that should take one Tab stop instead of one per control.",
    "A column of tools beside a canvas, with `orientation: \"vertical\"`."
  ],
  whenNotToUse: [
    { text: "Two or three related buttons that should each be a Tab stop.", instead: "button-group" },
    { text: "A set of toggles where only one can be on, on its own.", instead: "toggle-group" },
    { text: "An app's menus of commands, such as File and Edit.", instead: "menubar" },
    { text: "Links between pages.", instead: "navigation-links" }
  ],
  usage: `
import { Toolbar } from "effect/ui/kit"
import { ToolbarButton, ToolbarGroup, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"

// In the model: \`bold: Schema.Boolean\`. In the messages: \`ToggledBold: {}\`, \`PressedUndo: {}\`.
// \`undoIcon\` and \`boldIcon\` are <svg> elements.
Toolbar(h, {
  props: { items: [{ value: "undo" }, { value: "bold", group: "marks" }, { value: "help" }], groups: [{ value: "marks" }] },
  view: (toolbar) =>
    ToolbarRoot(h, toolbar, { label: "Formatting" }).children(
      ToolbarButton(h, toolbar, { value: "undo", label: "Undo" }).on("click", Msg.PressedUndo()).children(undoIcon),
      ToolbarSeparator(h, toolbar),
      ToolbarGroup(h, toolbar, { value: "marks", label: "Text style" }).children(
        ToolbarButton(h, toolbar, { value: "bold", label: "Bold" })
          .attrs({ "aria-pressed": model.bold ? "true" : "false", "data-pressed": model.bold ? "" : undefined })
          .on("click", Msg.ToggledBold())
          .children(boldIcon)
      ),
      ToolbarSeparator(h, toolbar),
      ToolbarLink(h, toolbar, { value: "help", href: "/help" }).children("Help")
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus into the toolbar, to the item focused last or else the first item that can take focus, then out of it. Only one item is a Tab stop." },
    { keys: ["ArrowRight"], action: "In a horizontal toolbar, moves to the next item, wrapping to the first. `ArrowLeft` moves to the previous item." },
    { keys: ["ArrowDown"], action: "In a vertical toolbar, moves to the next item, wrapping to the first. `ArrowUp` moves to the previous item." },
    { keys: ["Home"], action: "From a button or link, moves to the first item. `End` moves to the last." },
    { keys: ["Enter"], action: "Presses the focused button or follows the focused link, as on any button or link. `Space` also presses a button." }
  ],
  accessibility: [
    "The root has `role=\"toolbar\"` and `aria-orientation`, named by `label`. A screen reader says \"Formatting, toolbar\" as focus enters, then each control's name.",
    "`ToolbarGroup` has `role=\"group\"`, named by its `label`, and `ToolbarSeparator` has `role=\"separator\"`.",
    "An icon button has no text, so pass `label`: it becomes the button's `aria-label`. Leave `label` out of a button with visible text, or the label replaces it.",
    "For a toggle, chain `aria-pressed` and `data-pressed` on `ToolbarButton`, or stack a toggle group's item on it with `element`. A pressed button fills with the brand colour, a change of fill, not only of text colour; `aria-pressed` is what a screen reader reads.",
    "A disabled item fades but, by default, stays in the arrow keys' order so people can find it. Its clicks are cancelled. Set `focusableWhenDisabled: false` on its entry in `items` to skip it.",
    "In a text input, the arrow keys move the caret and leave the input only from the end of the text, or from its start for the previous item. `ToolbarInput` is named by `label`, or by `placeholder` when there's no `label`.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap. Arrow keys held with Alt, Ctrl, Meta or Shift do nothing.",
    "Focus shows the base focus outline around the item."
  ],
  motion: "Buttons, links and the input change colour over 150ms on hover and when pressed. With `prefers-reduced-motion: reduce`, Fibre's base styles make the change instant.",
  responsive: "A horizontal toolbar is one row that doesn't wrap, so on a narrow screen it overflows. Keep it to the controls people need, move the rest into a menu, or put it in a box that scrolls sideways. Buttons are 32px tall, and an icon button is 32px square. `ToolbarInput` is 176px wide unless `class` says otherwise.",
  aiNotes: [
    "The kit's `items` prop is required: one entry for every button, link and input, in the order they're drawn, each with a `value`. A part whose `value` isn't in `items` fails the render.",
    "Each part takes the kit's `toolbar` parts second. `label` is required on `ToolbarRoot`, and `value` on `ToolbarButton`, `ToolbarLink`, `ToolbarInput` and `ToolbarGroup`.",
    "List each group in the `groups` prop and give its items `group`, so disabling the group disables them.",
    "`ToolbarButton`'s `size` is `\"icon\"` by default, a 32px square. Pass `size: \"text\"` for a button with a word in it.",
    "Put at most one text input in a horizontal toolbar, as its last item: Left and Right also move the caret.",
    "To put a menu trigger or a toggle group item in the toolbar, pass it as `element`: `ToolbarButton(h, toolbar, { value, element: menu.trigger(h.button) })`.",
    "Don't add a Tab stop of your own inside: the toolbar keeps one for the whole bar."
  ],
  related: ["toggle-group", "button-group", "menubar", "menu"],
  options: {
    ToolbarRoot: {
      label: "The toolbar's accessible name, such as \"Formatting\". Required."
    },
    ToolbarButton: {
      value: "The `value` of this button's entry in the kit's `items`. Required.",
      size: "`icon` makes it a 32px square, for an icon; `text` pads it for a word. `icon` when left out.",
      label: "The button's `aria-label`. Pass it for an icon button; leave it out when the button has visible text.",
      element: "Another kit part to stack the button on, such as a toggle group's item or a menu's trigger. A plain `<button>` when left out."
    },
    ToolbarLink: {
      value: "The `value` of this link's entry in the kit's `items`. Required.",
      href: "The URL the link goes to. Required."
    },
    ToolbarInput: {
      value: "The `value` of this input's entry in the kit's `items`, not its text. Chain `.value(...)` for the text. Required.",
      type: "The input's `type`. `\"text\"` when left out.",
      placeholder: "The hint shown while the input is empty. It is also the input's name when `label` is left out.",
      label: "The input's `aria-label`. The `placeholder` when left out."
    },
    ToolbarGroup: {
      value: "The `value` of this group's entry in the kit's `groups`. Required.",
      label: "The group's `aria-label`, such as \"Text style\"."
    }
  }
} satisfies Doc
