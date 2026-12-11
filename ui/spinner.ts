import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const variants = {
  default: "",
  brand: "text-brand",
  muted: "text-muted-foreground"
} as const

const sizes = {
  xs: "size-3 border-[1.5px]",
  sm: "size-3.5 border-[1.5px]",
  default: "size-4 border-2",
  lg: "size-6 border-2",
  xl: "size-8 border-[2.5px]"
} as const

/** The ring's colour: `default` follows the text, `brand` and `muted` use those theme colours. */
export type SpinnerVariant = keyof typeof variants

/** The ring's diameter: `xs` 12px, `sm` 14px, `default` 16px, `lg` 24px, `xl` 32px. */
export type SpinnerSize = keyof typeof sizes

/**
 * The classes of a spinner's turning ring, for another element that should
 * look and turn like one. It adds no role or name.
 */
export const spinnerVariants = (
  options: {
    /** The ring's colour. `default` when left out. */
    readonly variant?: SpinnerVariant | undefined
    /** The ring's diameter. `default` when left out. */
    readonly size?: SpinnerSize | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-block shrink-0 rounded-full border-current/20 border-t-current align-middle",
    "animate-spin motion-reduce:animate-none",
    sizes[options.size ?? "default"],
    variants[options.variant ?? "default"],
    options.class
  )

/** The words a spinner says. English by default. */
export type SpinnerLabels = {
  /** Its name when no `label` is given. */
  readonly loading: string
}

/** The English words of `Spinner`. */
export const spinnerLabels: SpinnerLabels = { loading: "Loading" }

/**
 * A turning ring that says something is loading, when you can't say how
 * long it will take: `Spinner(h, { label: "Loading invoices" })`. It is a
 * `role="status"` named by `label`, or hidden from screen readers with
 * `decorative: true` when text beside it already says so.
 */
export const Spinner = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The ring's colour: `default` follows the text, `brand` the brand colour, `muted` the muted text colour. */
    readonly variant?: SpinnerVariant | undefined
    /** The ring's diameter: `xs` 12px, `sm` 14px, `default` 16px, `lg` 24px, `xl` 32px. */
    readonly size?: SpinnerSize | undefined
    readonly class?: string | undefined
    /** What is loading, such as "Loading invoices". The status's accessible name. `labels.loading` when left out. */
    readonly label?: string | undefined
    /** Its words, for another language. Any left out stay English; see `spinnerLabels`. */
    readonly labels?: Partial<SpinnerLabels> | undefined
    /** Hides the spinner from screen readers, for when text beside it says what is happening. `label` is then ignored. */
    readonly decorative?: boolean | undefined
  } = {}
) => {
  const ring = h.span.class(spinnerVariants(options))
  return options.decorative === true
    ? ring.attr("aria-hidden", "true")
    : ring.attrs({ role: "status", "aria-label": options.label ?? { ...spinnerLabels, ...options.labels }.loading })
}
