import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Menu } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { type ButtonSize, type ButtonVariant, buttonVariants } from "#ui/button"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `Menu` hands to `view`. Each part below takes only the piece it uses. */
export type MenuParts = Component.Headless.Parts<typeof Menu>

/** `destructive` marks an item that deletes something or can't be undone. */
export type MenuItemVariant = "default" | "destructive"

// Shared by every kind of item. The highlighted item gets the accent fill and
// a brand bar at its start edge, so it shows by shape as well as colour, also
// while focus stays in a `MenuInput`. Keyboard focus keeps the base outline,
// drawn inside the item so the scrolling popup doesn't clip it.
const itemClass =
  "group/menu-item relative flex min-h-8 cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-start text-[13px] " +
  "select-none outline-offset-[-2px] transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
  "before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-transparent " +
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[highlighted]:before:bg-brand " +
  "data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

const variants = {
  default: "",
  destructive:
    "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive " +
    "data-[highlighted]:before:bg-destructive [&_svg]:text-destructive"
} as const satisfies Record<MenuItemVariant, string>

// Checkbox and radio items keep room at the start for their mark.
const markedClass = "ps-8"

const chevron = <Msg>(h: Html.H<Msg>, d: string, className: string) =>
  h.svg.class(className).attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

/**
 * The button that opens the menu, drawn as a Fibre `Button` (`outline` by
 * default). It says it opens a menu and whether it is open, and keeps the
 * accent fill while the menu is open. Put a `MenuChevron` after the label.
 */
export const MenuTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "trigger">,
  options: {
    /** Turns the trigger off: it can't be pressed and the menu can't open. */
    readonly disabled?: boolean | undefined
    /** Opens the menu when the pointer rests on the trigger. Off by default. */
    readonly openOnHover?: boolean | undefined
    /** With `openOnHover`, how long in milliseconds the pointer rests before the menu opens. */
    readonly delay?: number | undefined
    /** With `openOnHover`, how long in milliseconds after the pointer leaves before the menu closes. */
    readonly closeDelay?: number | undefined
    readonly class?: string | undefined
    /** The trigger's look, as a `Button`'s `variant`. `outline` by default. */
    readonly variant?: ButtonVariant | undefined
    /** The trigger's size, as a `Button`'s `size`. */
    readonly size?: ButtonSize | undefined
  } = {}
) =>
  menu.trigger({
    element: h.button.class(buttonVariants({
      variant: options.variant ?? "outline",
      size: options.size,
      class: cn("group/menu-trigger data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground", options.class)
    })),
    disabled: options.disabled,
    openOnHover: options.openOnHover,
    delay: options.delay,
    closeDelay: options.closeDelay
  })

/**
 * A small chevron for the end of a `MenuTrigger`. It turns over while the
 * menu is open. It is decoration, hidden from screen readers.
 */
export const MenuChevron = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  chevron(
    h,
    "M4 6l4 4 4-4",
    cn(
      "size-3.5 shrink-0 opacity-60 transition-transform duration-(--duration-fast) motion-reduce:transition-none " +
        "group-data-[popup-open]/menu-trigger:rotate-180",
      options.class
    )
  )

/**
 * The box the kit places next to the trigger. It sits in the top layer, so
 * the browser's own popover look is reset here; style the `MenuPopup` inside.
 */
export const MenuPositioner = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "positioner">,
  options: { readonly class?: string | undefined } = {}
) =>
  menu.positioner(h.div.class(cn("z-50 m-0 overflow-visible border-0 bg-transparent p-0 text-inherit outline-none", options.class)))

/**
 * The menu's surface, Fibre's shared floating box. It is at least 200px or
 * the trigger's width, at most 320px or the room beside the trigger, and
 * scrolls when it is taller than the room left. Opened from the keyboard it
 * shows at once; with the pointer it fades and grows from the trigger.
 */
export const MenuPopup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "popup">,
  options: { readonly class?: string | undefined } = {}
) =>
  menu.popup(PositionerPopup(h, {
    class: cn(
      "min-w-[max(12.5rem,var(--anchor-width))] max-w-[min(20rem,var(--available-width))] content-start gap-0 p-1 " +
        "data-[instant]:transition-none",
      options.class
    )
  }))

/**
 * An action. Picking it reports its `value` in `Picked` and closes the menu.
 * Put a `MenuShortcut` after the label to show its key.
 */
export const MenuItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "item">,
  options: {
    readonly class?: string | undefined
    /** The item's `value`, as listed in the menu's `items`. `Picked` reports it. */
    readonly value: string
    /** `destructive` colours the item for an action that deletes or can't be undone. Say so in its label too. */
    readonly variant?: MenuItemVariant | undefined
    /** Indents the label to line up with checkbox and radio items. */
    readonly inset?: boolean | undefined
    /** Whether picking the item closes the menu. `true` by default. */
    readonly closeOnClick?: boolean | undefined
  }
) =>
  menu.item({
    element: h.div.class(cn(itemClass, variants[options.variant ?? "default"], options.inset === true && markedClass, options.class)),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that is a real link, so it can open in a new tab. Use it for
 * items that go to another page.
 */
export const MenuLinkItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "linkItem">,
  options: {
    readonly class?: string | undefined
    /** The item's `value`, as listed in the menu's `items`. */
    readonly value: string
    /** Where the link goes. */
    readonly href: string
    /** Whether following the link closes the menu. `false` by default. */
    readonly closeOnClick?: boolean | undefined
  }
) =>
  menu.linkItem({
    element: h.a.attr("href", options.href).class(cn(itemClass, "no-underline", options.class)),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that turns a setting on or off. It is checked when its entry in
 * `items` has `checked: true`, and shows a tick at its start then. Picking
 * it leaves the menu open unless `closeOnClick` says otherwise.
 */
export const MenuCheckboxItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "checkboxItem">,
  options: {
    readonly class?: string | undefined
    /** The item's `value`, as listed in the menu's `items`, where `checked` says whether it's ticked. */
    readonly value: string
    /** Whether picking the item closes the menu. `false` by default. */
    readonly closeOnClick?: boolean | undefined
  }
) =>
  menu.checkboxItem({
    element: h.div.class(cn(itemClass, markedClass, options.class)).children(
      h.span.class("pointer-events-none absolute start-2 grid size-4 place-items-center").attr("aria-hidden", "true").children(
        chevron(h, "M3.5 8.5l3 3 6-7", "invisible group-data-[checked]/menu-item:visible")
      )
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/** Holds radio items, of which one is picked. Name it with `label`. */
export const MenuRadioGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioGroup">,
  options: {
    readonly class?: string | undefined
    /** The group's accessible name, such as "Sort by". Not shown: add a `MenuLabel` for a visible one. */
    readonly label?: string | undefined
  } = {}
) => menu.radioGroup(h.div.class(cn("grid", options.class)).attr("aria-label", options.label))

/**
 * One choice of a `MenuRadioGroup`. The one whose entry in `items` has
 * `checked: true` shows a dot at its start. Picking it leaves the menu open
 * unless `closeOnClick` says otherwise.
 */
export const MenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "radioItem">,
  options: {
    readonly class?: string | undefined
    /** The item's `value`, as listed in the menu's `items`. */
    readonly value: string
    /** Whether picking the item closes the menu. `false` by default. */
    readonly closeOnClick?: boolean | undefined
  }
) =>
  menu.radioItem({
    element: h.div.class(cn(itemClass, markedClass, options.class)).children(
      h.span.class("pointer-events-none absolute start-2 grid size-4 place-items-center").attr("aria-hidden", "true").children(
        h.span.class("invisible size-1.5 rounded-full bg-current group-data-[checked]/menu-item:visible")
      )
    ),
    value: options.value,
    closeOnClick: options.closeOnClick
  })

/**
 * An item that opens a submenu. It takes two sets of parts: the parent
 * menu's, for the item, and the submenu's, for the trigger. It shows a
 * chevron at its end, pointing the way the submenu opens, and keeps the
 * accent fill while the submenu is open.
 */
export const MenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "item">,
  submenu: Pick<MenuParts, "submenuTrigger">,
  options: {
    readonly class?: string | undefined
    /** The item's `value` in the parent menu's `items`, and the submenu's `parentItem`. */
    readonly value: string
    /** Indents the label to line up with checkbox and radio items. */
    readonly inset?: boolean | undefined
  }
) =>
  menu.item({
    element: submenu.submenuTrigger(
      h.div.class(cn(
        itemClass,
        "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground",
        options.inset === true && markedClass,
        options.class
      )).children(
        // `order-last` puts it after the label the caller adds.
        chevron(h, "M6 4l4 4-4 4", "order-last ms-auto opacity-60 rtl:-scale-x-100")
      )
    ),
    value: options.value
  })

/** Wraps items that belong together, named by the `MenuLabel` with the same `group`. */
export const MenuGroup = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "group">,
  options: {
    readonly class?: string | undefined
    /** The name the group's `MenuLabel` shares, unique in the menu. */
    readonly group: string
  }
) => menu.group({ element: h.div.class(cn("grid", options.class)), group: options.group })

/** A group's heading, in small capitals. It names its `MenuGroup` for screen readers. */
export const MenuLabel = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "groupLabel">,
  options: {
    readonly class?: string | undefined
    /** The `group` of the `MenuGroup` this heads. */
    readonly group: string
  }
) =>
  menu.groupLabel({
    element: h.div.class(cn(
      "px-2 pt-2 pb-1 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase",
      options.class
    )),
    group: options.group
  })

/** A hairline between items. Screen readers hear it as a separator. */
export const MenuSeparator = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "separator">,
  options: { readonly class?: string | undefined } = {}
) => menu.separator(h.div.class(cn("-mx-1 my-1 h-px shrink-0 bg-border", options.class)))

/**
 * An item's key, such as "⌘D", at the item's end in small monospaced text.
 * It is read as part of the item's name, after a space, so write it in a
 * form people can say.
 */
export const MenuShortcut = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .class(cn("ms-auto ps-4 font-mono text-[11px] tracking-wide text-muted-foreground", options.class))
    // The space keeps the key apart from the label in the item's name; the layout drops it.
    .children(" ")

/**
 * A search field at the top of the popup that filters the items. Focus
 * stays in it while the arrow keys move the highlight. Give it a `label`
 * or a `placeholder`: it is named by one of them.
 */
export const MenuInput = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "input">,
  options: {
    readonly class?: string | undefined
    /** The hint shown while it is empty, and its name when there's no `label`. */
    readonly placeholder?: string | undefined
    /** The field's accessible name, such as "Filter actions". */
    readonly label?: string | undefined
  } = {}
) =>
  menu.input(
    h.input
      .class(cn(
        "mb-1 h-8 w-full min-w-0 rounded-sm border bg-background px-2 text-[13px] placeholder:text-muted-foreground " +
          "focus-visible:outline-offset-0",
        options.class
      ))
      .attrs({ placeholder: options.placeholder, "aria-label": options.label ?? options.placeholder })
  )

/** Wraps the items a `MenuInput` filters. */
export const MenuList = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "list">,
  options: { readonly class?: string | undefined } = {}
) => menu.list(h.div.class(cn("grid", options.class)))

/**
 * Shown while the filter matches nothing, and announced politely. It is
 * `undefined` while items match: chain with `?.children(...)`.
 */
export const MenuEmpty = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "empty">,
  options: { readonly class?: string | undefined } = {}
) => menu.empty(h.div.class(cn("px-2 py-6 text-center text-[13px] text-muted-foreground", options.class)))
