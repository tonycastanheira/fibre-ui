import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Shortcuts to actions on an area or an item, opened with a right click or a long press, such as Rename and Delete on a file row.",
    "An editor or canvas where people expect a right click to offer actions on what's under the pointer."
  ],
  whenNotToUse: [
    { text: "The only way to reach an action. A context menu is hidden until opened: offer the same actions in a visible button or menu too.", instead: "menu" },
    { text: "Actions behind a visible button.", instead: "menu" },
    { text: "Content that isn't a list of actions.", instead: "popover" },
    { text: "A short label shown on hover.", instead: "tooltip" }
  ],
  usage: `
import { ContextMenu } from "effect/ui/kit"
import { ContextMenuItem, ContextMenuPopup, ContextMenuPositioner, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger } from "#ui/context-menu"

// In the model: \`menuOpen: Schema.Boolean\`.
// In the messages: \`ToggledMenu: { open: Schema.Boolean }\` and \`PickedAction: { value: Schema.String }\`.
ContextMenu(h, {
  key: "file-row-menu",
  props: {
    open: model.menuOpen,
    items: [
      { value: "rename", label: "Rename" },
      { value: "delete", label: "Delete" }
    ]
  },
  onEmit: {
    RequestedOpen: () => Msg.ToggledMenu({ open: true }),
    RequestedClose: () => Msg.ToggledMenu({ open: false }),
    Picked: ({ value }) => Msg.PickedAction({ value }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (contextMenu) =>
    h.div.children(
      ContextMenuTrigger(h, contextMenu, { class: "rounded-md border p-4" }).children("report.pdf"),
      ContextMenuPositioner(h, contextMenu).children(
        ContextMenuPopup(h, contextMenu).children(
          ContextMenuItem(h, contextMenu, { value: "rename" }).children("Rename", ContextMenuShortcut(h).children("F2")),
          ContextMenuSeparator(h, contextMenu),
          ContextMenuItem(h, contextMenu, { value: "delete", variant: "destructive" }).children("Delete")
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the trigger area, which is a Tab stop." },
    { keys: ["Shift+F10"], action: "On the focused trigger, opens the menu against it with the first item highlighted. The `ContextMenu` key does the same." },
    { keys: ["ArrowDown", "ArrowUp"], action: "Move to the next or previous item, wrapping round." },
    { keys: ["Home", "End"], action: "Move to the first or the last item." },
    { keys: ["A–Z"], action: "Typing moves to the next item whose label starts with the letters typed." },
    { keys: ["Enter", "Space"], action: "Pick the highlighted item, or open its submenu." },
    { keys: ["ArrowRight", "ArrowLeft"], action: "Open or close a submenu, swapped in a right-to-left layout." },
    { keys: ["Escape"], action: "Closes the menu, and focus goes back to where it was before it opened. `Tab` does the same." }
  ],
  accessibility: [
    "The popup is a `menu` of `menuitem`, `menuitemcheckbox` and `menuitemradio` items, as in a `Menu`, so a screen reader says \"Rename, menu item, 1 of 2\".",
    "It is always modal: while it's open the rest of the page is hidden from screen readers and can't be pressed.",
    "The trigger area gets `tabindex=\"0\"` so the keyboard can reach it, but it has no role and nothing says it has a menu. Tell people with visible text, such as \"Right-click, or press Shift+F10\", or give the area a role and name that fit what it is.",
    "Few people know a context menu is there. Every action in it must also be reachable another way.",
    "The highlighted item is marked by the accent background only. Checked items show a tick or a dot, so their state doesn't rest on colour.",
    "The trigger shows a focus ring when focused from the keyboard."
  ],
  motion: "The popup fades in and grows from 95% over 150ms, and fades out over 100ms. When the keyboard opens or closes it, the change is instant. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "On a touch screen, a finger held still on the trigger for 500ms opens the menu under it; moving it more than 10px cancels. The trigger turns off text selection and the browser's own long-press menu. The popup is 200px to 320px wide and flips to stay on screen. Items are 30px tall.",
  aiNotes: [
    "`props.open` and `props.items` are required. `open` is controlled: set it from `RequestedOpen` and `RequestedClose`. `onEmit` also needs `Picked`, `Highlighted` and `Settled`.",
    "List every item's `value` and `label` in `props.items`, in the order they're drawn.",
    "The popup and item parts are `Menu`'s, under `ContextMenu*` names. They take the context menu's parts, or a submenu's.",
    "For a submenu, draw a `Menu` with `parentItem` inside the popup and open it with `ContextMenuSubTrigger`.",
    "When several areas share one menu, give each `ContextMenuTrigger` an `id`, which also keys it.",
    "A context menu and a menu under the same parent each need a `key`.",
    "It has no filter. For a menu people search, use `Menu` with `MenuInput`."
  ],
  related: ["menu", "menubar", "popover"],
  options: {
    ContextMenuTrigger: {
      id: "The trigger's `id`, when several areas share one menu. It also keys the element."
    },
    ContextMenuSubTrigger: {
      value: "The item's value in the context menu's `items`, and the submenu's `parentItem`.",
      inset: "Indents the label to line up with checkbox and radio items."
    }
  }
} satisfies Doc
