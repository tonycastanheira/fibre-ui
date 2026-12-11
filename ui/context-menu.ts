import type { Html } from "effect/ui/html"
import type { ContextMenuParts } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type MenuParts, MenuSubTrigger } from "#ui/menu"

// A context menu's popup and items are a menu's, under their own names.
export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuLinkItem as ContextMenuLinkItem,
  MenuPopup as ContextMenuPopup,
  MenuPositioner as ContextMenuPositioner,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut
} from "#ui/menu"

/**
 * The area a right click, a long press, `Shift+F10` or the Menu key opens
 * the menu on. It is a Tab stop and a named `group`, and tells assistive
 * technology that `Shift+F10` opens its menu, so it is never a nameless
 * focusable box. Name it with `label`, or chain an `aria-label`; chain
 * another `role` when the area is something more specific.
 */
export const ContextMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "trigger">,
  options: {
    readonly class?: string | undefined
    /** The area's `id`, when several areas share one menu: `RequestedOpen` reports it. It also keys the area. */
    readonly id?: string | undefined
    /** The area's accessible name, such as "report.pdf". */
    readonly label?: string | undefined
  } = {}
) => {
  const area = h.div
    .class(cn(
      "rounded-md select-none [-webkit-touch-callout:none] transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
        "data-[popup-open]:bg-accent/60",
      options.class
    ))
    .attrs({ role: "group", "aria-label": options.label, "aria-keyshortcuts": "Shift+F10" })
  return contextMenu.trigger(options.id === undefined ? area : area.id(options.id).key(options.id))
}

/**
 * An item of the context menu that opens a submenu, as `MenuSubTrigger`:
 * the context menu's parts first, for the item, then the submenu's.
 */
export const ContextMenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  contextMenu: Pick<ContextMenuParts, "item">,
  submenu: Pick<MenuParts, "submenuTrigger">,
  options: {
    /** The item's `value` in the context menu's `items`, and the submenu's `parentItem`. */
    readonly value: string
    /** Indents the label to line up with checkbox and radio items. */
    readonly inset?: boolean | undefined
    readonly class?: string | undefined
  }
) => MenuSubTrigger(h, contextMenu, submenu, options)
