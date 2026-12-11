import type { Html } from "effect/ui/html"
import { Toggle as KitToggle, type ToggleElement, type ToggleProps } from "effect/ui/kit"
import { cn } from "#lib/cn"

// Pressed is never colour alone: a borderless toggle gains a brand border,
// and an outlined one's border thickens to 2px with an inset ring. An SVG
// inside with `data-fill` also fills in.
const variants = {
  default: "border border-transparent bg-transparent hover:bg-muted hover:text-foreground " +
    "data-[pressed]:border-brand data-[pressed]:bg-brand-soft data-[pressed]:text-brand-soft-foreground",
  outline: "border bg-background shadow-sm hover:bg-muted hover:text-foreground " +
    "data-[pressed]:border-brand data-[pressed]:bg-brand-soft data-[pressed]:text-brand-soft-foreground " +
    "data-[pressed]:inset-ring data-[pressed]:inset-ring-brand"
} as const

const sizes = {
  sm: "h-7 min-w-7 px-1.5 text-xs",
  default: "h-8.5 min-w-8.5 px-2 text-[13px]",
  lg: "h-10 min-w-10 px-2.5 text-sm"
} as const

/** The look: `default` has no border until pressed, `outline` is bordered at rest. */
export type ToggleVariant = keyof typeof variants

/** The height and text size: `sm` 28px, `default` 34px, `lg` 40px. */
export type ToggleSize = keyof typeof sizes

/**
 * A toggle's classes, keyed on `data-pressed` and `data-disabled`, for a kit
 * part that writes those attributes, such as a toggle group's item.
 */
export const toggleVariants = (
  options: {
    /** The look. `default` when left out. */
    readonly variant?: ToggleVariant | undefined
    /** The size. `default` when left out. */
    readonly size?: ToggleSize | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap text-muted-foreground",
    "transition-colors motion-reduce:transition-none data-[disabled]:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[pressed]:[&_svg[data-fill]]:fill-current",
    sizes[options.size ?? "default"],
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A button that stays pressed until pressed again, such as Bold:
 * `Toggle(h, { props: { pressed: model.bold }, onToggle: ({ pressed }) => Msg.BoldToggled({ pressed }) })`.
 * It is the kit's `Toggle`, a native `<button>` with `aria-pressed`. Name it
 * with its text or an `aria-label`, the same in both states.
 */
export const Toggle = <Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    /** The look: `default` has no border or background until hovered or pressed, `outline` has a border and a shadow, for a toggle on its own. `default` when left out. */
    readonly variant?: ToggleVariant | undefined
    /** The height and text size: `sm` 28px with 12px text, `default` 34px with 13px text, `lg` 40px with 14px text. */
    readonly size?: ToggleSize | undefined
    readonly class?: string | undefined
    /** The `<button>` to draw on, to share it with another part such as a tooltip trigger. `h.button` when left out. */
    readonly element?: ToggleElement<Msg, R> | undefined
    /** `pressed`, which lives in your model, and `disabled`. */
    readonly props: ToggleProps
    /** The message to send, from the new `pressed`, when the toggle is pressed. */
    readonly onToggle?: ((event: { readonly pressed: boolean }) => NoInfer<Msg> | undefined) | undefined
  }
): ToggleElement<Msg, R> => {
  const base: ToggleElement<Msg, R> = options.element ?? h.button
  return KitToggle(h, {
    element: base.class(toggleVariants(options)),
    props: options.props,
    ...(options.onToggle === undefined ? {} : { onToggle: options.onToggle })
  })
}
