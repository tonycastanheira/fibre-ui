import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** The kind of message: sets the border, background and icon colour. */
export type AlertVariant = "default" | "info" | "success" | "warning" | "destructive"

const variants: Record<AlertVariant, string> = {
  default: "bg-card [&>svg]:text-foreground",
  info: "border-brand/30 bg-brand-wash [&>svg]:text-brand",
  success: "border-success/30 bg-success/10 [&>svg]:text-success",
  warning: "border-warning/40 bg-warning/10 [&>svg]:text-warning",
  destructive: "border-destructive/30 bg-destructive/10 [&>svg]:text-destructive [&>[data-alert-title]]:text-destructive"
}

/**
 * The alert's classes, to style another element as one. It adds no
 * behaviour. A first child `<svg>` sits in the start corner, beside the text.
 */
export const alertVariants = (
  options: { readonly class?: string | undefined; readonly variant?: AlertVariant | undefined } = {}
): string =>
  cn(
    "relative grid w-full min-w-0 gap-1 rounded-md border px-4 py-3 text-[13px] text-foreground",
    "has-[>svg:first-child]:ps-11 [&>svg:first-child]:absolute [&>svg:first-child]:start-4 [&>svg:first-child]:top-3.5 [&>svg]:size-4",
    "has-[[data-alert-close]]:pe-10",
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A message that stays in place on the page, such as a trial ending or a
 * failed import. It is a plain `<div>` with no role, read in order with the
 * page. Put an icon first, then `AlertTitle`, `AlertDescription` and
 * `AlertActions`. For a message that appears after something happened,
 * chain `.attr("role", "alert")` so it is announced.
 */
export const Alert = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default`, `info`, `success`, `warning` or `destructive`. `destructive` also colours the title. `default` when left out. */
    readonly variant?: AlertVariant | undefined
  } = {}
) => h.div.class(alertVariants(options)).attr("data-variant", options.variant ?? "default")

/** The message in a few words, in medium weight. A paragraph, not a heading. */
export const AlertTitle = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 leading-snug font-medium", options.class)).attr("data-alert-title", "")

/** More detail under the title. Links in it are underlined. */
export const AlertDescription = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("text-foreground/80 [&_a]:underline [&_a]:underline-offset-2 [&_p]:m-0", options.class))

/** One or two buttons under the description. They wrap onto more lines when they don't fit. */
export const AlertActions = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("mt-2 flex flex-wrap items-center gap-2", options.class))

/**
 * A 24px close button with a cross, in the top end corner. It does nothing
 * by itself: chain `.on("click", ...)` and remove the alert from the model.
 */
export const AlertClose = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The button's accessible name, such as "Dismiss the trial notice". "Dismiss" when left out. */
    readonly label?: string | undefined
  } = {}
) =>
  h.button
    .class(cn(
      "absolute end-2.5 top-2.5 inline-flex size-6 items-center justify-center rounded-sm text-muted-foreground",
      "transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground",
      options.class
    ))
    .attrs({ type: "button", "aria-label": options.label ?? "Dismiss", "data-alert-close": "" })
    .children(
      h.svg.class("size-3.5").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
      )
    )
