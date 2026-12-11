import type { Html } from "effect/ui/html"
import type { AlertDialogParts } from "effect/ui/kit"
import { cn } from "#lib/cn"
import {
  DialogBackdrop,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"

/** How wide the popup is. Both shrink to fit a narrow screen. */
export type AlertDialogSize = "sm" | "default"

/** The layer that dims the page. A press on it does nothing: an alert dialog needs an answer. */
export const AlertDialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: { readonly class?: string | undefined } = {}
) => DialogBackdrop(h, alertDialog, options)

/** The fixed layer that centres the popup, with 16px of room around it. */
export const AlertDialogViewport = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: { readonly class?: string | undefined } = {}
) => DialogViewport(h, alertDialog, options)

/**
 * The alert dialog's box, with `role="alertdialog"` from the kit. It is never
 * taller than the screen: a long description scrolls inside it rather than
 * being cut off on a short screen or at 400% zoom.
 */
export const AlertDialogPopup = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: {
    readonly class?: string | undefined
    /** The width: `sm` up to 384px, `default` up to 448px. `default` when left out. */
    readonly size?: AlertDialogSize | undefined
  } = {}
) => DialogPopup(h, alertDialog, { size: options.size ?? "default", class: options.class })

/** The title and the description, stacked. */
export const AlertDialogHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  DialogHeader(h, { class: cn("pe-0", options.class) })

/** The question, as an `<h2>`. It names the alert dialog: always draw one. */
export const AlertDialogTitle = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: { readonly class?: string | undefined } = {}
) => DialogTitle(h, alertDialog, options)

/** What happens if people go on. A screen reader reads it as the alert dialog opens: always draw one. */
export const AlertDialogDescription = <Msg>(
  h: Html.H<Msg>,
  alertDialog: AlertDialogParts,
  options: { readonly class?: string | undefined } = {}
) => DialogDescription(h, alertDialog, options)

/** The answers, at the end of the row. They wrap onto a new line when they don't fit. */
export const AlertDialogFooter = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  DialogFooter(h, options)
