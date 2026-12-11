import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Dialog } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Dialog` hands its `view`: the parts these functions style. */
export type DialogParts = Component.Headless.Parts<typeof Dialog>

/** How wide the popup is: `sm`, `default` and `lg` are widths; `full` fills the screen. */
export type DialogSize = "sm" | "default" | "lg" | "full"

const popupSizes: Record<DialogSize, string> = {
  sm: "max-w-sm",
  default: "max-w-md",
  lg: "max-w-2xl",
  full: "h-full max-w-none rounded-none border-0 data-[starting-style]:translate-y-4 data-[starting-style]:scale-100 data-[ending-style]:translate-y-4 data-[ending-style]:scale-100"
}

/**
 * The layer that dims the page behind the dialog. It fades in and out with
 * the dialog. In a nested dialog the kit draws none, so the page isn't
 * dimmed twice.
 */
export const DialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: { readonly class?: string | undefined } = {}
) =>
  dialog.backdrop(h.div.class(cn(
    "fixed inset-0 bg-foreground/30 dark:bg-background/75",
    "transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
    options.class
  )))

/**
 * The fixed layer that centres the popup on the screen, with 16px of room
 * around it. It lets presses through to the backdrop, so a press beside the
 * popup still closes the dialog.
 */
export const DialogViewport = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: {
    readonly class?: string | undefined
    /** Pass `"full"` with a full-screen popup, to drop the 16px of room around it. Other sizes keep it. */
    readonly size?: DialogSize | undefined
  } = {}
) =>
  dialog.viewport(h.div.class(cn(
    "pointer-events-none fixed inset-0 flex items-center justify-center",
    options.size === "full" ? "p-0" : "p-4",
    options.class
  )))

/**
 * The dialog's box: a card-coloured surface with a hairline border and the
 * float shadow. It is never taller than the screen: when its content is,
 * it scrolls inside itself, so nothing is cut off on a short screen or at
 * 400% zoom. It fades and grows as it opens. With a dialog open inside it,
 * it steps back and up a little.
 */
export const DialogPopup = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: {
    readonly class?: string | undefined
    /**
     * The width: `sm` up to 384px, `default` up to 448px, `lg` up to 672px,
     * or `full`, the whole screen with no border or corners. Always as narrow
     * as the screen less 16px on each side. `default` when left out.
     */
    readonly size?: DialogSize | undefined
  } = {}
) =>
  dialog.popup(h.div.class(cn(
    "pointer-events-auto relative flex max-h-full w-full min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain",
    "rounded-md border bg-popover p-5 text-[13px] text-popover-foreground shadow-float",
    "origin-center transition-[opacity,scale,translate] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
    "data-[nested-dialog-open]:-translate-y-[calc(0.75rem*var(--nested-dialogs))] data-[nested-dialog-open]:scale-[calc(1-0.05*var(--nested-dialogs))]",
    popupSizes[options.size ?? "default"],
    options.class
  )))

/** The title and description, stacked, with room on the end side for `DialogCloseIcon`. */
export const DialogHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("grid gap-1.5 pe-8", options.class))

/** The dialog's `<h2>` heading. It names the dialog for a screen reader: always draw one. */
export const DialogTitle = <Msg>(h: Html.H<Msg>, dialog: DialogParts, options: { readonly class?: string | undefined } = {}) =>
  dialog.title(h.h2.class(cn("m-0 text-base leading-snug font-semibold", options.class)))

/** A sentence under the title, in the muted colour. It describes the dialog for a screen reader. */
export const DialogDescription = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: { readonly class?: string | undefined } = {}
) => dialog.description(h.p.class(cn("m-0 text-muted-foreground", options.class)))

/** The dialog's main content, such as its fields. */
export const DialogBody = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /**
     * Lets the body scroll on its own, between hairlines above and below it,
     * so the header and footer stay in view when the content is long. The
     * body is then a tab stop, so the keyboard can scroll it.
     */
    readonly scrollable?: boolean | undefined
    /**
     * With `scrollable`, names the body for a screen reader, such as
     * "The terms", and makes it a `region`. Left out, the body is still a
     * tab stop, so a keyboard can scroll it, but has no name.
     */
    readonly label?: string | undefined
  } = {}
) => {
  const body = h.div.class(cn(
    "grid gap-3",
    options.scrollable === true &&
      "-mx-5 min-h-0 flex-1 overflow-y-auto overscroll-contain border-y px-5 py-4 -outline-offset-2",
    options.class
  ))
  // A scrolling body is a tab stop, so the keyboard can scroll it even when
  // nothing inside it can take focus.
  return options.scrollable === true
    ? body.attrs({ tabindex: "0", ...(options.label === undefined ? {} : { role: "region", "aria-label": options.label }) })
    : body
}

/** The answers, at the end of the row. They wrap onto a new line when they don't fit. */
export const DialogFooter = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex flex-wrap items-center justify-end gap-2", options.class))

/**
 * A 28px close button with a cross, in the popup's top end corner. Keep a
 * visible Cancel or Close button in the footer too: the icon is easy to miss.
 */
export const DialogCloseIcon = <Msg>(
  h: Html.H<Msg>,
  dialog: DialogParts,
  options: {
    readonly class?: string | undefined
    /** The button's accessible name. "Close" when left out. */
    readonly label?: string | undefined
  } = {}
) =>
  dialog.close(h.button.class(cn(
    "absolute end-3 top-3 inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground",
    "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground",
    options.class
  )))
    .attr("aria-label", options.label ?? "Close")
    .children(
      h.svg.class("size-4").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
      )
    )
