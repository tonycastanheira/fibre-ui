import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Menubar } from "effect/ui/kit"
import { cn } from "#lib/cn"
import type { MenuParts } from "#ui/menu"

type MenubarParts = Component.Headless.Parts<typeof Menubar>

/**
 * The bar the menus sit in: a row, or a column with the kit's
 * `orientation: "vertical"`, framed by a hairline. When the row is wider
 * than its container it wraps onto another line rather than running past
 * it. Name it with `label`.
 */
export const MenubarRoot = <Msg>(
  h: Html.H<Msg>,
  menubar: Pick<MenubarParts, "root">,
  options: {
    readonly class?: string | undefined
    /** The bar's accessible name, such as "Editor". Without it the bar has none. */
    readonly label?: string | undefined
  } = {}
) =>
  menubar.root(
    h.div
      .class(cn(
        "group/menubar flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-md border bg-background p-0.5 " +
          "data-[orientation=vertical]:min-w-40 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        options.class
      ))
      .attr("aria-label", options.label)
  )

/**
 * One menu's trigger in the bar, in place of a `MenuTrigger`. It is a
 * `menuitem` of the bar, keeps the accent fill while its menu is open, and in
 * a vertical bar shows a chevron pointing at the menu beside it.
 */
export const MenubarTrigger = <Msg>(
  h: Html.H<Msg>,
  menu: Pick<MenuParts, "trigger">,
  options: {
    /** Turns the trigger off, so its menu can't open. */
    readonly disabled?: boolean | undefined
    /** Ignored in a menubar: the bar decides when menus open. */
    readonly openOnHover?: boolean | undefined
    /** Ignored in a menubar. */
    readonly delay?: number | undefined
    /** Ignored in a menubar. */
    readonly closeDelay?: number | undefined
    readonly class?: string | undefined
  } = {}
) =>
  menu.trigger({
    element: h.button
      .class(cn(
        "inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium whitespace-nowrap " +
          "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent " +
          "data-[popup-open]:bg-accent data-[popup-open]:text-accent-foreground data-[disabled]:opacity-50 " +
          "group-data-[orientation=vertical]/menubar:justify-between [&_svg]:size-3.5 [&_svg]:shrink-0",
        options.class
      ))
      .children(
        // Only in a vertical bar; `order-last` keeps it after the label the caller adds.
        h.svg.class("order-last hidden opacity-60 group-data-[orientation=vertical]/menubar:block rtl:-scale-x-100")
          .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
          .children(
            h.path.attrs({ d: "M6 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
          )
      ),
    disabled: options.disabled,
    openOnHover: options.openOnHover,
    delay: options.delay,
    closeDelay: options.closeDelay
  })
