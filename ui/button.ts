import type { Html } from "effect/ui/html"
import { Button as KitButton, type ButtonElement, type ButtonProps } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { Spinner } from "#ui/spinner"

const variants = {
  default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary/88",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/75",
  outline: "border bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  brand: "bg-brand text-brand-foreground shadow-sm hover:bg-brand/88",
  destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/88",
  // Underlined at rest, not only on hover: beside other text, colour alone
  // would be the only sign that it can be pressed.
  link: "h-auto px-0 text-brand underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
} as const

const sizes = {
  default: "h-8.5 gap-1.5 px-3 text-[13px]",
  sm: "h-7 gap-1 px-2.5 text-xs",
  lg: "h-10 gap-2 px-4 text-sm",
  icon: "size-8.5 text-[13px]",
  "icon-sm": "size-7 text-xs"
} as const

// A square button has room for one glyph: while loading, its spinner, the
// first child, stands in for the icon.
const loadingIcon = "[&[data-loading]>:not(:first-child)]:hidden"

/** The look: `default` (primary ink), `secondary`, `outline`, `ghost`, `brand`, `destructive` or `link`. */
export type ButtonVariant = keyof typeof variants

/** The size: `default` 34px, `sm` 28px, `lg` 40px tall, or the square `icon` (34px) and `icon-sm` (28px). */
export type ButtonSize = keyof typeof sizes

/**
 * A button's classes, for another element that should look like one, such
 * as a link: `h.a.class(buttonVariants({ variant: "outline" }))`.
 */
export const buttonVariants = (
  options: {
    /** The look. `default` when left out. */
    readonly variant?: ButtonVariant | undefined
    /** The size. `default` when left out. */
    readonly size?: ButtonSize | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap select-none",
    "transition-colors motion-reduce:transition-none active:translate-y-px motion-reduce:active:translate-y-0",
    "disabled:opacity-50 [&[aria-disabled=true]:not([data-loading])]:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    sizes[options.size ?? "default"],
    (options.size === "icon" || options.size === "icon-sm") && loadingIcon,
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A native button that runs one action: `Button(h, { onPress: Msg.Saved() }).children("Save")`.
 * It is the kit's `Button`, so it is `type="button"` unless `props.type`
 * says otherwise, and with `loading` it stays focusable while it ignores
 * presses.
 */
export const Button = <Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    /** The look: `default` (primary ink), `secondary`, `outline`, `ghost`, `brand`, `destructive` or `link`. `default` when left out. */
    readonly variant?: ButtonVariant | undefined
    /** The size: `default` 34px, `sm` 28px, `lg` 40px tall, or the square `icon` and `icon-sm`. `default` when left out. */
    readonly size?: ButtonSize | undefined
    readonly class?: string | undefined
    /**
     * Draws a spinner before the label and disables the button while it
     * stays focusable, with `aria-disabled="true"`. No `onPress` is sent
     * until it is `false` again. On an `icon` or `icon-sm` button the
     * spinner takes the icon's place.
     */
    readonly loading?: boolean | undefined
    /** The `<button>` builder to use, from another part such as a tooltip trigger, so both share one element. `h.button` when left out. */
    readonly element?: ButtonElement<Msg, R> | undefined
    /** The kit's props: `disabled`, `focusableWhenDisabled`, and `type` (`"button"` by default). */
    readonly props?: ButtonProps | undefined
    /** The message a press sends, by click, `Enter` or `Space`. Nothing is sent while disabled or loading. */
    readonly onPress?: NoInfer<Msg> | undefined
  } = {}
): ButtonElement<Msg, R> => {
  const loading = options.loading === true
  const base: ButtonElement<Msg, R> = options.element ?? h.button
  const styled = base.class(buttonVariants(options))
  const element = loading
    ? styled
      .attr("data-loading", "")
      .children(Spinner(h, { size: options.size === "sm" || options.size === "icon-sm" ? "sm" : "default", decorative: true }))
    : styled
  return KitButton(h, {
    element,
    props: loading ? { ...options.props, disabled: true, focusableWhenDisabled: true } : options.props,
    ...(options.onPress === undefined ? {} : { onPress: options.onPress })
  })
}
