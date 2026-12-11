import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A row of menus along the top of an editor or a desktop-style app, such as File, Edit and View.",
    "Many commands that fall into a few named groups, where people expect to browse menus as in a desktop program.",
    "A side column of menus in a tool panel, with `orientation: \"vertical\"`."
  ],
  whenNotToUse: [
    { text: "Moving between the pages of a site.", instead: "navigation-menu" },
    { text: "One list of actions behind a single button.", instead: "menu" },
    { text: "A row of buttons and toggles that act at once.", instead: "toolbar" },
    { text: "Finding a command by typing its name.", instead: "command-palette" }
  ],
  usage: `
import { Menu, Menubar } from "effect/ui/kit"
import { MenuItem, MenuPopup, MenuPositioner } from "#ui/menu"
import { MenubarRoot, MenubarTrigger } from "#ui/menubar"

// \`menus\` is \`[{ name: "File", items: [{ value: "new", label: "New file" }] }, …]\`.
// In the model: \`open: Schema.NullOr(Schema.String)\`, the open menu's name.
// In the messages: \`Opened: { menu }\`, \`Closed: { menu }\`, \`Picked: { menu, value }\`, all strings.
Menubar(h, {
  key: "editor-menubar",
  props: {},
  view: (menubar) =>
    MenubarRoot(h, menubar, { label: "Editor" }).children(
      ...menus.map(({ name, items }) =>
        Menu(h, {
          key: name,
          props: { open: model.open === name, items },
          onEmit: {
            RequestedOpen: () => Msg.Opened({ menu: name }),
            RequestedClose: () => Msg.Closed({ menu: name }),
            Picked: ({ value }) => Msg.Picked({ menu: name, value }),
            Highlighted: () => undefined,
            RequestedQuery: () => undefined,
            Settled: () => undefined
          },
          view: (menu) =>
            h.div.children(
              MenubarTrigger(h, menu).children(name),
              MenuPositioner(h, menu).children(
                MenuPopup(h, menu).children(
                  ...items.map((item) => MenuItem(h, menu, { value: item.value }).children(item.label))
                )
              )
            )
        })
      )
    )
})
// In \`update\`, clear \`open\` on \`Closed\` only if it still names that menu.`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the bar's one Tab stop: the trigger that last had focus, or the first enabled one. The next `Tab` leaves the bar." },
    { keys: ["ArrowRight"], action: "On a trigger, moves focus to the next trigger, wrapping to the first. In an open menu, opens the next menu, unless the highlighted item opens a submenu. In a vertical bar, `ArrowDown` moves to the next trigger instead." },
    { keys: ["ArrowLeft"], action: "On a trigger, moves focus to the previous trigger, wrapping to the last. In an open menu, opens the previous menu, unless it closes a submenu. In a vertical bar, `ArrowUp` moves to the previous trigger instead." },
    { keys: ["Home"], action: "On a trigger, moves focus to the first trigger. `End` moves to the last." },
    { keys: ["Enter"], action: "On a trigger, opens its menu. `Space` does the same. Focusing a trigger alone opens nothing." },
    { keys: ["ArrowDown"], action: "In a horizontal bar, opens the focused trigger's menu on its first item. `ArrowUp` opens it on its last item." },
    { keys: ["Escape"], action: "Closes the open menu and puts focus back on its trigger." }
  ],
  accessibility: [
    "The root has `role=\"menubar\"` and `aria-orientation`, and each trigger becomes a `menuitem` of it. A screen reader says the bar's name, \"menu bar\", then the focused trigger, such as \"File, menu item, collapsed\".",
    "Pass `label` to `MenubarRoot`: it sets `aria-label` on the bar. Without it, the bar has no name.",
    "Only one trigger is a Tab stop, so the bar costs one `Tab` press to pass. Arrow keys move inside it.",
    "The open menu's trigger keeps its highlighted background while the menu is open, so the link between trigger and menu doesn't rely on focus alone.",
    "While a menu is open the bar is modal by default: the page doesn't scroll, and a click outside only closes the menu.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` follow the reading direction.",
    "Disabled triggers dim to 45% and ignore the pointer. Say why a menu is disabled in nearby text."
  ],
  motion: "A trigger's background changes over 150ms on hover. A menu's popup fades and grows from 95% scale over 150ms as it opens, and fades out over 100ms. Moving between menus with the keyboard or the pointer swaps them with no transition. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut these to near zero.",
  responsive: "The bar is as wide as its triggers and doesn't wrap, so keep to a few short menu names. Each trigger is 28px tall, which is small for touch: on a phone, prefer a single `menu` behind one button. `orientation: \"vertical\"` stacks the triggers in a column at least 160px wide, with a chevron pointing at the menu beside it.",
  aiNotes: [
    "Draw every menu as a kit `Menu` inside `MenubarRoot`, with its `MenubarTrigger`, `MenuPositioner` and `MenuPopup` together. The bar finds its triggers in document order.",
    "Keep which menu is open as one nullable value. When a menu reports `RequestedClose`, clear the value only if it still names that menu, because another menu may already have opened.",
    "Set `orientation`, `modal`, `disabled` and `loopFocus` in the `Menubar` props. A `Menu`'s own `modal`, `openOnHover` and `delay` are ignored inside a menubar.",
    "Use `MenubarTrigger`, not `MenuTrigger`, for the bar's triggers.",
    "Always pass `label` to `MenubarRoot`.",
    "Don't use a menubar for site navigation: its keyboard model is for applications."
  ],
  related: ["menu", "toolbar", "navigation-menu", "context-menu"],
  options: {
    MenubarRoot: {
      label: "Names the bar for a screen reader, as its `aria-label`, such as \"Editor\"."
    },
    MenubarTrigger: {
      disabled: "Turns the trigger off, so its menu can't be opened.",
      openOnHover: "Not used in a menubar.",
      delay: "Not used in a menubar.",
      closeDelay: "Not used in a menubar."
    }
  }
} satisfies Doc
