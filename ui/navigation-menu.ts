import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { NavigationMenu } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { PositionerPopup } from "#ui/positioning"

/** What the kit's `NavigationMenu` hands to `view`. */
export type NavigationMenuParts = Component.Headless.Parts<typeof NavigationMenu>

// Triggers and top-level links share a shape.
const topClass =
  "inline-flex h-8.5 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-foreground/80 no-underline " +
  "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent hover:text-foreground"

/**
 * The `nav` landmark, named by `label`. Pass the same `orientation` as the
 * kit's props: this one lays the list out, the kit's sets the arrow keys.
 */
export const NavigationMenuRoot = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: {
    readonly class?: string | undefined
    /** The landmark's accessible name, such as "Main". Make it differ from the page's other navigations. */
    readonly label: string
    /** `horizontal` puts the items in a row, `vertical` in a column. `horizontal` by default. */
    readonly orientation?: "horizontal" | "vertical" | undefined
  }
) =>
  navigationMenu.root(
    h.nav
      .class(cn("group/navigation-menu relative max-w-full", options.class))
      .attrs({ "aria-label": options.label, "data-orientation": options.orientation ?? "horizontal" })
  )

/**
 * The list of triggers and links. A horizontal list wraps onto another line
 * when it is wider than its container, so it never runs past it.
 */
export const NavigationMenuList = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: { readonly class?: string | undefined } = {}
) =>
  navigationMenu.list(
    h.ul
      // A list without bullets keeps its list role in Safari only with an explicit one.
      .attr("role", "list")
      .class(cn(
        "m-0 flex list-none flex-wrap items-center gap-1 p-0 " +
          "group-data-[orientation=vertical]/navigation-menu:flex-col group-data-[orientation=vertical]/navigation-menu:items-stretch",
        options.class
      ))
  )

/** One entry of the list, holding a trigger or a link. */
export const NavigationMenuItem = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: {
    readonly class?: string | undefined
    /** A key for the item, unique in the list. */
    readonly key: string
  }
) => navigationMenu.item(h.li.key(options.key).class(cn("flex", options.class)))

/**
 * A button that opens its item's panel. It keeps the accent fill while the
 * panel is open. Put a `NavigationMenuChevron` after the label.
 */
export const NavigationMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: {
    readonly class?: string | undefined
    /** The item's value: the kit's `value` prop names it while its panel is open. */
    readonly value: string
    /** Turns the trigger off: it dims and doesn't open. */
    readonly disabled?: boolean | undefined
  }
) =>
  navigationMenu.trigger({
    element: h.button.class(cn(
      topClass,
      "group/navigation-trigger data-[popup-open]:bg-accent data-[popup-open]:text-foreground disabled:opacity-50 " +
        "group-data-[orientation=vertical]/navigation-menu:w-full group-data-[orientation=vertical]/navigation-menu:justify-between",
      options.class
    )),
    value: options.value,
    disabled: options.disabled
  })

/**
 * A chevron for the end of a trigger, pointing the way its panel opens. In a
 * horizontal menu it points down and turns over while the panel is open; in
 * a vertical one it points to the inline end, where the panel opens with
 * `side: "inline-end"`, mirrored in a right-to-left layout. Decoration,
 * hidden from screen readers.
 */
export const NavigationMenuChevron = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.svg
    .class(cn(
      "size-3 shrink-0 opacity-60 transition-transform duration-(--duration-fast) motion-reduce:transition-none " +
        "group-data-[orientation=horizontal]/navigation-menu:group-data-[popup-open]/navigation-trigger:rotate-180 " +
        "group-data-[orientation=vertical]/navigation-menu:-rotate-90 group-data-[orientation=vertical]/navigation-menu:rtl:rotate-90",
      options.class
    ))
    .attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
    .children(
      h.path.attrs({ d: "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
    )

/**
 * A link in the list, beside the triggers. The link to the page being shown
 * is `active`: it gets `aria-current="page"`, bolder text and a brand bar
 * under it, so it doesn't rest on colour.
 */
export const NavigationMenuLink = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: {
    readonly class?: string | undefined
    /** Where the link goes. */
    readonly href: string
    /** Marks the link to the page being shown. */
    readonly active?: boolean | undefined
  }
) =>
  navigationMenu.link({
    element: h.a.attr("href", options.href).class(cn(
      topClass,
      "data-[active]:font-semibold data-[active]:text-foreground data-[active]:shadow-[inset_0_-2px_0_var(--brand)]",
      options.class
    )),
    active: options.active
  })

/**
 * A link inside a panel, as a block: put its title in a `span` and a line
 * about it in a `p`. Focus shows the base outline, drawn inside the link;
 * hover fills it with the accent. The `active` one gets `aria-current="page"`,
 * the brand wash and a brand bar at its start.
 */
export const NavigationMenuPanelLink = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: {
    readonly class?: string | undefined
    /** Where the link goes. */
    readonly href: string
    /** Marks the link to the page being shown. */
    readonly active?: boolean | undefined
  }
) =>
  navigationMenu.link({
    element: h.a.attr("href", options.href).class(cn(
      "relative grid gap-0.5 rounded-sm px-3 py-2 text-[13px] text-foreground no-underline outline-offset-[-2px] " +
        "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent " +
        "before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full " +
        "data-[active]:bg-brand-wash data-[active]:before:bg-brand " +
        "[&>p]:m-0 [&>p]:text-xs [&>p]:text-muted-foreground [&>span]:font-medium",
      options.class
    )),
    active: options.active
  })

/**
 * Holds the panel while one shows, in the top layer. It is `undefined`
 * while no panel shows: chain with `?.children(...)`, inside the root after
 * the list.
 */
export const NavigationMenuPortal = <Msg>(h: Html.H<Msg>, navigationMenu: NavigationMenuParts) =>
  navigationMenu.portal(h.div.class("m-0 overflow-visible border-0 bg-transparent p-0"))

/** The box the kit places under the open trigger. */
export const NavigationMenuPositioner = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: { readonly class?: string | undefined } = {}
) => navigationMenu.positioner(h.div.class(cn("z-50 outline-none", options.class)))

/**
 * The panel's surface, Fibre's shared floating box. It fades and grows in
 * as it opens, and as the panel changes it eases to the new panel's size.
 */
export const NavigationMenuPopup = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: { readonly class?: string | undefined } = {}
) =>
  navigationMenu.popup(PositionerPopup(h, {
    class: cn(
      // The viewport scrolls instead of the popup, so the arrow isn't clipped.
      "relative block h-(--popup-height) w-(--popup-width) max-w-[calc(100vw-1rem)] gap-0 overflow-visible p-0 " +
        "transition-[opacity,scale,width,height]",
      options.class
    )
  }))

/**
 * Holds the open item's panel. Draw only that panel inside, keyed by the
 * open value: as it changes, the old one fades out and the new one in. It
 * scrolls when the panel is taller than the room below the trigger.
 */
export const NavigationMenuViewport = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: { readonly class?: string | undefined } = {}
) =>
  navigationMenu.viewport(h.div.class(cn(
    "relative max-h-(--available-height) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[inherit] " +
      "[&>[data-current]]:transition-opacity [&>[data-current]]:duration-(--duration-fast) " +
      "[&>[data-current][data-starting-style]]:opacity-0 " +
      "[&>[data-previous]]:start-0 [&>[data-previous]]:top-0 [&>[data-previous]]:w-(--popup-width) " +
      "[&>[data-previous]]:transition-opacity [&>[data-previous]]:duration-(--duration-fast) " +
      "[&>[data-previous][data-ending-style]]:opacity-0 motion-reduce:[&>*]:transition-none",
    options.class
  )))

/**
 * A small square turned 45° that points from the panel to its trigger, on
 * whichever side the panel opens, `inline-start` and `inline-end` included.
 * Decoration, hidden from screen readers. Leave room for it with a
 * `sideOffset` of 10.
 */
export const NavigationMenuArrow = <Msg>(
  h: Html.H<Msg>,
  navigationMenu: NavigationMenuParts,
  options: { readonly class?: string | undefined } = {}
) =>
  navigationMenu.arrow(h.div.class(cn(
    "z-10 block size-2.5 rotate-45 border bg-popover data-[uncentered]:invisible " +
      "data-[side=bottom]:-top-[5px] data-[side=bottom]:border-r-0 data-[side=bottom]:border-b-0 " +
      "data-[side=top]:-bottom-[5px] data-[side=top]:border-t-0 data-[side=top]:border-l-0 " +
      "data-[side=left]:-right-[5px] data-[side=left]:border-b-0 data-[side=left]:border-l-0 " +
      "data-[side=right]:-left-[5px] data-[side=right]:border-t-0 data-[side=right]:border-r-0 " +
      // The logical sides point the same ways as `right` and `left`, swapped in a right-to-left layout.
      "data-[side=inline-end]:-start-[5px] data-[side=inline-start]:-end-[5px] " +
      "data-[side=inline-end]:ltr:border-t-0 data-[side=inline-end]:ltr:border-r-0 " +
      "data-[side=inline-end]:rtl:border-b-0 data-[side=inline-end]:rtl:border-l-0 " +
      "data-[side=inline-start]:ltr:border-b-0 data-[side=inline-start]:ltr:border-l-0 " +
      "data-[side=inline-start]:rtl:border-t-0 data-[side=inline-start]:rtl:border-r-0",
    options.class
  )))
