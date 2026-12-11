import type { Html } from "effect/ui/html"
import { Separator as KitSeparator, type SeparatorElement, type SeparatorProps } from "effect/ui/kit"
import { cn } from "#lib/cn"

const rule = "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full " +
  "data-[orientation=vertical]:min-h-[1em] data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch"

const variants = {
  default: `${rule} bg-border`,
  strong: `${rule} bg-foreground`,
  brand: `${rule} bg-brand`,
  dashed: "shrink-0 border-dashed data-[orientation=horizontal]:w-full data-[orientation=horizontal]:border-t " +
    "data-[orientation=vertical]:min-h-[1em] data-[orientation=vertical]:self-stretch data-[orientation=vertical]:border-s",
  // Two rules drawn by the element's own ::before and ::after, with the text
  // between them in the normal flow.
  label: "flex w-full items-center gap-3 text-xs whitespace-nowrap text-muted-foreground " +
    "before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']"
} as const

/** The look: `default`, `strong`, `brand`, `dashed`, or `label` for text between two rules. */
export type SeparatorVariant = keyof typeof variants

/**
 * A separator's classes, for another element that should only look like
 * one, without its role. It reads `data-orientation` for the direction.
 */
export const separatorVariants = (
  options: {
    /** The look. `default` when left out. */
    readonly variant?: SeparatorVariant | undefined
    readonly class?: string | undefined
  } = {}
): string => cn(variants[options.variant ?? "default"], options.class)

/**
 * A line between two groups of content: `Separator(h)`, or
 * `Separator(h, { props: { orientation: "vertical" } })` in a row. It is the
 * kit's `Separator`, a `role="separator"` with `aria-orientation`.
 *
 * With `variant: "label"` it puts its children between two rules, such as
 * "or". That one is not a `separator`: a separator's children are hidden
 * from screen readers, so it is a plain element whose text is read.
 */
export const Separator = <Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    /** The look: `default` a 1px rule in the border colour, `strong` in the text colour, `brand` in the brand colour, `dashed` a dashed line, `label` its children between two rules. `default` when left out. */
    readonly variant?: SeparatorVariant | undefined
    readonly class?: string | undefined
    /** A `div` builder to turn into the separator, to stack it on another part. `h.div` when left out. */
    readonly element?: SeparatorElement<Msg, R> | undefined
    /** The kit's props: `orientation`, `"horizontal"` (the default) or `"vertical"`. Sets `aria-orientation` and `data-orientation`. */
    readonly props?: SeparatorProps | undefined
  } = {}
): SeparatorElement<Msg, R> => {
  const variant = options.variant ?? "default"
  const base: SeparatorElement<Msg, R> = options.element ?? h.div
  const styled = base.class(separatorVariants({ variant, class: options.class }))
  return KitSeparator(h, {
    // The kit keeps a caller's `role="none"` and drops `aria-orientation`.
    element: variant === "label" ? styled.attr("role", "none") : styled,
    ...(options.props === undefined ? {} : { props: options.props })
  })
}
