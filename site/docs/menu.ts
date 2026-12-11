import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A button that opens a short list of actions on one thing, such as Rename, Duplicate and Delete on a file.",
    "Settings that are quick to flip and don't need a form, as checkbox or radio items, such as \"Show hidden files\".",
    "A few related actions that would crowd a toolbar if each had its own button.",
    "A long list of actions people search through, with `MenuInput` filtering the items."
  ],
  whenNotToUse: [
    { text: "Picking a value for a form field.", instead: "select" },
    { text: "Moving between the pages of a site.", instead: "navigation-menu" },
    { text: "Actions on an area opened with a right click.", instead: "context-menu" },
    { text: "A row of menus along the top of an app, such as File, Edit and View.", instead: "menubar" },
    { text: "Content that isn't a list of actions, such as a form.", instead: "popover" },
    { text: "Two or three actions with room to show them all. Use buttons." , instead: "button-group" }
  ],
  usage: `
import { Menu } from "effect/ui/kit"
import { MenuCheckboxItem, MenuChevron, MenuItem, MenuPopup, MenuPositioner, MenuSeparator, MenuShortcut, MenuTrigger } from "#ui/menu"

// In the model: \`menuOpen: Schema.Boolean\` and \`showHidden: Schema.Boolean\`.
// In the messages: \`ToggledMenu: { open: Schema.Boolean }\`
// and \`PickedAction: { value: Schema.String, checked: Schema.optional(Schema.Boolean) }\`.
Menu(h, {
  key: "file-actions",
  props: {
    open: model.menuOpen,
    sideOffset: 6,
    items: [
      { value: "rename", label: "Rename" },
      { value: "hidden", label: "Show hidden files", checked: model.showHidden },
      { value: "delete", label: "Delete" }
    ]
  },
  onEmit: {
    RequestedOpen: () => Msg.ToggledMenu({ open: true }),
    RequestedClose: () => Msg.ToggledMenu({ open: false }),
    Picked: ({ value, checked }) => Msg.PickedAction({ value, checked }),
    Highlighted: () => undefined,
    RequestedQuery: () => undefined,
    Settled: () => undefined
  },
  view: (menu) =>
    h.div.children(
      MenuTrigger(h, menu).children("Actions", MenuChevron(h)),
      MenuPositioner(h, menu).children(
        MenuPopup(h, menu).children(
          MenuItem(h, menu, { value: "rename" }).children("Rename", MenuShortcut(h).children("F2")),
          MenuCheckboxItem(h, menu, { value: "hidden", closeOnClick: false }).children("Show hidden files"),
          MenuSeparator(h, menu),
          MenuItem(h, menu, { value: "delete", variant: "destructive" }).children("Delete")
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Enter", "Space"], action: "On the trigger, open the menu. On an item, pick it. On an item with a submenu, open the submenu." },
    { keys: ["ArrowDown"], action: "On the trigger, opens the menu on the first item. In the menu, moves to the next item, wrapping round." },
    { keys: ["ArrowUp"], action: "On the trigger, opens the menu on the last item. In the menu, moves to the previous item, wrapping round." },
    { keys: ["Home", "End"], action: "Move to the first or the last item." },
    { keys: ["ArrowRight"], action: "On an item with a submenu, opens it. Swapped with `ArrowLeft` in a right-to-left layout." },
    { keys: ["ArrowLeft"], action: "In a submenu, closes it and goes back to its item in the parent menu." },
    { keys: ["A–Z"], action: "Typing moves to the next item whose label starts with the letters typed." },
    { keys: ["Escape"], action: "Closes the menu, and focus goes back to the trigger." },
    { keys: ["Tab"], action: "Closes the menu and moves focus on from the trigger." }
  ],
  accessibility: [
    "The trigger is a `button` with `aria-haspopup=\"menu\"` and `aria-expanded`, so a screen reader says \"Actions, menu button, collapsed\".",
    "The popup is a `menu`. Items are `menuitem`, `menuitemcheckbox` or `menuitemradio`, with `aria-checked` on the last two, so a screen reader says \"Show hidden files, menu item checkbox, not checked\". A submenu's item has `aria-haspopup=\"menu\"` too.",
    "Disabled items are still reached by the arrow keys, so a screen reader can find them, but can't be picked. They dim to 50% opacity.",
    "The root menu is modal by default: while it's open the rest of the page is hidden from screen readers and can't be pressed.",
    "Checked items show a tick or a dot as well as their state, and destructive items say what they do in their label, so neither rests on colour alone.",
    "The highlighted item gets the accent fill and a brand bar at its start edge, so it shows by shape as well as colour, also while focus stays in a `MenuInput`. Keyboard focus keeps the base 2px focus outline, drawn just inside the item so the scrolling popup doesn't clip it.",
    "`MenuShortcut` text is part of the item's name and is read after the label, kept apart by a space: \"Rename F2\". Write shortcuts people can read, or hide the symbol from screen readers.",
    "`MenuInput` takes its name from `label`, or from `placeholder` when there's no `label`. Give it one or the other."
  ],
  motion: "Opened with the pointer, the popup fades in and grows from 97% towards the trigger over the theme's fast duration (150ms by default), and leaves the same way. Opened or closed from the keyboard, it shows and hides at once. The highlight's fill changes over the same duration, and `MenuChevron` turns over while the menu is open. With `prefers-reduced-motion: reduce`, nothing moves.",
  responsive: "The popup is at least 200px or the trigger's width, at most 320px or the space beside the trigger, and scrolls when it's taller than the space below or above, so it still fits at 400% zoom. When it doesn't fit on its side, it flips. Items are at least 32px tall, which is small for a finger: on touch screens, keep menus short and leave room between them and other controls.",
  aiNotes: [
    "`props.open` and `props.items` are required. `open` is controlled: set it from `RequestedOpen` and `RequestedClose`. `onEmit` also needs `Picked`, `Highlighted`, `RequestedQuery` and `Settled`.",
    "List every item's `value` and `label` in `props.items`, in the order they're drawn. Typeahead and filtering read `label` from there, not from the markup.",
    "A checkbox or radio item is checked by `checked: true` in its `items` entry. Update it from `Picked`, which reports `checked`.",
    "`MenuItem` closes the menu when picked; link, checkbox and radio items don't. Pass `closeOnClick` to change that.",
    "`MenuTrigger` is a Fibre `Button`, `outline` by default: pass `variant` and `size` as you would to `Button`.",
    "A submenu is another `Menu` drawn inside the popup, with `parentItem` set to the item's value, opened by `MenuSubTrigger`. Own its `open` like the root's.",
    "`MenuEmpty` returns `undefined` while there are matches: chain with `?.children(...)`.",
    "Use `MenuLinkItem` for items that go to another page, so they are real links.",
    "Don't put form fields other than `MenuInput` in a menu: use a popover."
  ],
  related: ["context-menu", "menubar", "select", "popover", "navigation-menu"]
} satisfies Doc
