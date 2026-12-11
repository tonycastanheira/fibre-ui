import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Drawer, DrawerProvider } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Drawer` hands its `view`: the parts these functions style. */
export type DrawerParts = Component.Headless.Parts<typeof Drawer>

/** What the kit's `DrawerProvider` hands its `view`: the page's indent. */
export type DrawerProviderParts = Component.Headless.Parts<typeof DrawerProvider>

// Where the panel sits and how it moves, by the edge a swipe dismisses it to.
// The edge is physical, as the kit's `swipeDirection` is.
const edges = {
  down: "inset-x-0 bottom-0 max-h-[calc(100%-3rem)] rounded-t-md border-t " +
    "translate-y-[calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))] " +
    "data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
  up: "inset-x-0 top-0 max-h-[calc(100%-3rem)] rounded-b-md border-b " +
    "translate-y-(--drawer-swipe-movement-y) data-[starting-style]:-translate-y-full data-[ending-style]:-translate-y-full",
  left: "inset-y-0 left-0 w-[min(24rem,85%)] rounded-r-md border-r " +
    "translate-x-(--drawer-swipe-movement-x) data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
  right: "inset-y-0 right-0 w-[min(24rem,85%)] rounded-l-md border-l " +
    "translate-x-(--drawer-swipe-movement-x) data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full"
} as const

/**
 * The layer that dims the page behind the drawer. It fades in and out, and
 * lightens as a swipe pulls the drawer away.
 */
export const DrawerBackdrop = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: {
    /** Fill the positioned parent instead of the screen, for a drawer drawn with `topLayer: false`. */
    readonly contained?: boolean | undefined
    readonly class?: string | undefined
  } = {}
) =>
  drawer.backdrop(h.div.class(cn(
    options.contained === true ? "absolute" : "fixed",
    "inset-0 bg-foreground/30 opacity-[calc(1-var(--drawer-swipe-progress,0))] dark:bg-background/75",
    "transition-opacity duration-(--duration-slow) ease-standard motion-reduce:transition-none data-[swiping]:transition-none",
    "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
    options.class
  )))

/** The layer the panel sits in. It lets presses through to the backdrop. */
export const DrawerViewport = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: {
    /** Fill the positioned parent instead of the screen, for a drawer drawn with `topLayer: false`. */
    readonly contained?: boolean | undefined
    readonly class?: string | undefined
  } = {}
) =>
  drawer.viewport(h.div.class(cn(
    options.contained === true ? "absolute" : "fixed",
    "pointer-events-none inset-0 overflow-hidden",
    options.class
  )))

/**
 * The panel. It sits on the edge the kit's `swipeDirection` names (the
 * bottom by default), follows a swipe, and slides in and out from that
 * edge. It scrolls inside itself when its content is taller than the room
 * it has, so nothing is cut off at 400% zoom.
 */
export const DrawerPopup = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: {
    readonly class?: string | undefined
    /**
     * `"auto"`, the default, is as tall as its content. `"full"` makes a
     * bottom or top sheet as tall as the screen less 3rem, which snap
     * points need. A side drawer is always full height.
     */
    readonly size?: "auto" | "full" | undefined
  } = {}
) => {
  const vertical = drawer.swipeDirection === "down" || drawer.swipeDirection === "up"
  return drawer.popup(h.div.class(cn(
    "pointer-events-auto absolute flex flex-col overflow-y-auto overscroll-contain bg-popover text-[13px] text-popover-foreground shadow-float",
    edges[drawer.swipeDirection],
    vertical && options.size === "full" && "h-[calc(100%-3rem)]",
    "transition-[translate,scale] duration-(--duration-slow) ease-standard motion-reduce:transition-none",
    "data-[swipe-dismiss]:duration-[calc(var(--drawer-swipe-strength,1)*400ms)]",
    "data-[nested-drawer-open]:scale-[0.97]",
    vertical ? (drawer.swipeDirection === "down" ? "origin-top" : "origin-bottom") : "origin-center",
    options.class
  )))
}

/** A short bar at the top of a bottom sheet that shows it can be swiped. Decoration only: hidden from screen readers. */
export const DrawerHandle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-border", options.class)).attr("aria-hidden", "true")

/**
 * The bar as a button that moves the sheet to its next snap point, for a
 * drawer with snap points. Its target is 24px tall. Give it an
 * `aria-label`, such as "Resize filters", and pair it with `DrawerSnapStatus`.
 */
export const DrawerSnapHandle = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: { readonly class?: string | undefined } = {}) =>
  drawer.snapTrigger(h.button.class(cn(
    "mx-auto mt-1.5 flex h-6 w-16 shrink-0 items-center justify-center rounded-sm",
    "before:h-1 before:w-10 before:rounded-full before:bg-border before:transition-colors hover:before:bg-muted-foreground",
    "motion-reduce:before:transition-none",
    options.class
  )))

/** A hidden polite live region that says the sheet's height after each change. Put the words in it, such as "Half height". */
export const DrawerSnapStatus = <Msg>(h: Html.H<Msg>, drawer: DrawerParts) => drawer.snapStatus(h.div.class("sr-only"))

/**
 * The drawer's content, kept to a readable width on a wide screen. Its parts
 * stack from the top with 16px between them; given a height, such as
 * `h-full` in a side drawer, the extra room goes above `DrawerFooter`.
 */
export const DrawerContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("mx-auto flex w-full max-w-lg flex-col gap-4 p-4", options.class))

/** The title and description, stacked. */
export const DrawerHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("grid gap-1", options.class))

/** The drawer's `<h2>` heading. It names the drawer for a screen reader: always draw one. */
export const DrawerTitle = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: { readonly class?: string | undefined } = {}) =>
  drawer.title(h.h2.class(cn("m-0 text-base leading-snug font-semibold", options.class)))

/** A sentence under the title, in the muted colour. It describes the drawer for a screen reader. */
export const DrawerDescription = <Msg>(h: Html.H<Msg>, drawer: DrawerParts, options: { readonly class?: string | undefined } = {}) =>
  drawer.description(h.p.class(cn("m-0 text-muted-foreground", options.class)))

/**
 * Long content that scrolls inside the drawer. A finger scrolls it rather
 * than swiping the drawer, until it is scrolled to its top, and a mouse drag
 * selects its text. It is a tab stop, so the keyboard can scroll it too.
 */
export const DrawerScrollArea = <Msg>(
  h: Html.H<Msg>,
  drawer: DrawerParts,
  options: {
    readonly class?: string | undefined
    /** Names the area for a screen reader, such as "Files", and makes it a `region`. Left out, it is a tab stop with no name. */
    readonly label?: string | undefined
  } = {}
) =>
  drawer.content(h.div.class(cn("min-h-0 flex-1 overflow-y-auto overscroll-contain -outline-offset-2", options.class)))
    .attrs({ tabindex: "0", ...(options.label === undefined ? {} : { role: "region", "aria-label": options.label }) })

/** The buttons, stacked full width at the bottom. */
export const DrawerFooter = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("mt-auto flex flex-col gap-2", options.class))

/**
 * A wrapper around the page that steps back, smaller and with rounded
 * corners, while a drawer is open, as a native sheet does. Draw it in a
 * kit `DrawerProvider`, around the page, with `DrawerIndentBackground` behind it.
 */
export const DrawerIndent = <Msg>(h: Html.H<Msg>, provider: DrawerProviderParts, options: { readonly class?: string | undefined } = {}) =>
  provider.indent(h.div.class(cn(
    "relative min-h-dvh origin-top bg-background",
    "transition-[scale,border-radius] duration-(--duration-slow) ease-standard motion-reduce:transition-none",
    "data-[active]:scale-[calc(0.96+0.04*var(--drawer-swipe-progress,0))] data-[active]:overflow-hidden data-[active]:rounded-md",
    options.class
  )))

/** What shows around the page while `DrawerIndent` steps back. */
export const DrawerIndentBackground = <Msg>(
  h: Html.H<Msg>,
  provider: DrawerProviderParts,
  options: { readonly class?: string | undefined } = {}
) => provider.indentBackground(h.div.class(cn("fixed inset-0 -z-10 bg-muted", options.class)))
