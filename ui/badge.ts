import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

// The status variants keep their text in the foreground colour, which always
// meets 4.5:1: the theme only promises 3:1 for success, warning and
// destructive against the page. The tint, border and dot carry the colour.
const variants = {
  default: "border-transparent bg-primary text-primary-foreground",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  outline: "bg-background text-foreground",
  brand: "border-transparent bg-brand-soft text-brand-soft-foreground",
  success: "border-success/40 bg-success/10 text-foreground [&>[data-badge-dot]]:bg-success",
  warning: "border-warning/45 bg-warning/12 text-foreground [&>[data-badge-dot]]:bg-warning",
  destructive: "border-destructive/40 bg-destructive/10 text-foreground [&>[data-badge-dot]]:bg-destructive"
} as const

const sizes = {
  sm: "h-4.5 gap-1 px-1.5 text-[10px]",
  default: "h-5 gap-1 px-2 text-[11px]",
  lg: "h-6 gap-1.5 px-2.5 text-xs"
} as const

/** The colours: `default`, `secondary`, `outline`, `brand`, or the status tints `success`, `warning` and `destructive`. */
export type BadgeVariant = keyof typeof variants

/** The height and text size: `sm` 18px, `default` 20px, `lg` 24px. */
export type BadgeSize = keyof typeof sizes

/**
 * A badge's classes, for a link or a count that should look like one:
 * `h.a.class(badgeVariants({ variant: "outline" }))`. A link also gets a
 * hover colour.
 */
export const badgeVariants = (
  options: {
    /** The colours. `default` when left out. */
    readonly variant?: BadgeVariant | undefined
    /** The height and text size. `default` when left out. */
    readonly size?: BadgeSize | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-flex w-fit shrink-0 items-center rounded-sm border font-medium whitespace-nowrap tabular-nums",
    "[a&]:transition-colors [a&]:motion-reduce:transition-none [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
    sizes[options.size ?? "default"],
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A short status or label next to a record, such as "Paid" or "New":
 * `Badge(h, { variant: "success" }).children(BadgeDot(h), "Paid")`. It is a
 * plain `<span>`, so the words carry the meaning and the colour repeats it.
 */
export const Badge = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The colours: `default` primary, `secondary` and `outline` neutral, `brand` the soft brand colour, `success`, `warning` and `destructive` tinted for a status. `default` when left out. */
    readonly variant?: BadgeVariant | undefined
    /** The height and text size: `sm` 18px with 10px text, `default` 20px with 11px text, `lg` 24px with 12px text. */
    readonly size?: BadgeSize | undefined
    readonly class?: string | undefined
  } = {}
) => h.span.class(badgeVariants(options))

/**
 * A small dot before a badge's text, in the status variant's colour. It is
 * decoration, hidden from screen readers.
 */
export const BadgeDot = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .class(cn("size-1.5 shrink-0 rounded-full bg-current", options.class))
    .attrs({ "aria-hidden": "true", "data-badge-dot": "" })

/**
 * A button inside a badge that removes it, such as a tag: chain the message
 * with `.on("click", ...)`. The circle is 14px, but it takes presses over
 * 24px around it.
 */
export const BadgeRemove = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The button's accessible name, naming what it removes, such as "Remove design". Not shown. */
    readonly label: string
    readonly class?: string | undefined
  }
) =>
  h.button
    .class(cn(
      "relative -me-1 inline-flex size-3.5 shrink-0 items-center justify-center rounded-full opacity-70",
      "after:absolute after:-inset-[5px] after:content-['']",
      "transition-[opacity,background-color] motion-reduce:transition-none",
      "hover:bg-foreground/10 hover:opacity-100 focus-visible:opacity-100",
      options.class
    ))
    .attrs({ type: "button", "aria-label": options.label })
    .children(
      h.svg.class("size-2.5").attrs({ viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }).children(
        h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
      )
    )
