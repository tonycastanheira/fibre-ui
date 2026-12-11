import type { Doc } from "../doc.ts"

const parts = "The menu's parts, which the kit's `Menu` hands to `view`. Pass the whole object, or a submenu's for an item inside it."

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
    "Disabled items are still reached by the arrow keys, so a screen reader can find them, but can't be picked. They dim to 45% opacity.",
    "The root menu is modal by default: while it's open the rest of the page is hidden from screen readers and can't be pressed.",
    "Checked items show a tick or a dot as well as their state, and destructive items say what they do in their label, so neither rests on colour alone.",
    "The highlighted item is marked by the accent background only; the browser's focus ring is turned off on items. Check that the accent stands out from the popup in your theme.",
    "`MenuShortcut` text is part of the item's name and is read out with it. Write shortcuts people can read, or hide the symbol from screen readers.",
    "`MenuInput` takes its name from `label`, or from `placeholder` when there's no `label`. Give it one or the other."
  ],
  motion: "The popup fades in and grows from 95% over 150ms from the trigger, and fades out over 100ms. When the keyboard opens or closes it, the change is instant. `MenuChevron` turns over 150ms. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "The popup is at least 200px wide and at most 320px or the space beside the trigger, and scrolls when it's taller than the space below or above. When it doesn't fit on its side, it flips. Items are 30px tall, which is small for a finger: on touch screens, keep menus short and leave room between them and other controls.",
  aiNotes: [
    "`props.open` and `props.items` are required. `open` is controlled: set it from `RequestedOpen` and `RequestedClose`. `onEmit` also needs `Picked`, `Highlighted`, `RequestedQuery` and `Settled`.",
    "List every item's `value` and `label` in `props.items`, in the order they're drawn. Typeahead and filtering read `label` from there, not from the markup.",
    "A checkbox or radio item is checked by `checked: true` in its `items` entry. Update it from `Picked`, which reports `checked`.",
    "`MenuItem` closes the menu when picked; checkbox and radio items don't. Pass `closeOnClick` to change that.",
    "A submenu is another `Menu` drawn inside the popup, with `parentItem` set to the item's value, opened by `MenuSubTrigger`. Own its `open` like the root's.",
    "`MenuEmpty` returns `undefined` while there are matches: chain with `?.children(...)`.",
    "Use `MenuLinkItem` for items that go to another page, so they are real links.",
    "Don't put form fields other than `MenuInput` in a menu: use a popover."
  ],
  related: ["context-menu", "menubar", "select", "popover", "navigation-menu"],
  options: {
    MenuTrigger: {
      disabled: "Turns the trigger off: it can't be focused by pointer or opened.",
      openOnHover: "Opens the menu when the pointer rests on the trigger for `delay`. `false` when left out.",
      delay: "How long, in milliseconds, the pointer rests before the menu opens with `openOnHover`. 100 when left out.",
      closeDelay: "How long, in milliseconds, after the pointer leaves the trigger and popup before the menu closes with `openOnHover`. 0 when left out.",
      variant: "The trigger's look, as `Button`'s `variant`. `\"outline\"` when left out.",
      size: "The trigger's size, as `Button`'s `size`."
    },
    MenuItem: {
      value: "The item's value, as listed in the menu's `items`. `Picked` reports it.",
      variant: "`\"destructive\"` colours the item for an action that deletes or can't be undone. `\"default\"` when left out.",
      inset: "Indents the label to line up with checkbox and radio items.",
      closeOnClick: "Whether picking the item closes the menu. `true` when left out."
    },
    MenuLinkItem: {
      value: "The item's value, as listed in the menu's `items`.",
      href: "Where the link goes.",
      closeOnClick: "Whether following the link closes the menu. `true` when left out."
    },
    MenuCheckboxItem: {
      value: "The item's value, as listed in the menu's `items`, where `checked` says whether it's ticked.",
      closeOnClick: "Whether picking the item closes the menu. `false` when left out."
    },
    MenuRadioGroup: {
      label: "The group's accessible name, set as `aria-label`."
    },
    MenuRadioItem: {
      value: "The item's value, as listed in the menu's `items`. The one with `checked: true` shows the dot.",
      closeOnClick: "Whether picking the item closes the menu. `false` when left out."
    },
    MenuSubTrigger: {
      value: "The item's value in the parent menu's `items`, and the submenu's `parentItem`.",
      inset: "Indents the label to line up with checkbox and radio items."
    },
    MenuGroup: {
      group: "The name shared by the group's items and its `MenuLabel`. The menu's parts go in the second argument, as for every part."
    },
    MenuLabel: {
      group: "The name of the group this label heads, the same as its `MenuGroup`'s."
    },
    MenuInput: {
      placeholder: "Text shown in the empty input, and its accessible name when there's no `label`.",
      label: "The input's accessible name, set as `aria-label`."
    },
  }
} satisfies Doc
