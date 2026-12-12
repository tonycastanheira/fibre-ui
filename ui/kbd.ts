import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

const sizes = {
  sm: "h-4.5 min-w-4.5 px-1 text-[10px]",
  default: "h-5 min-w-5 px-1 text-[11px]",
  lg: "h-6 min-w-6 px-1.5 text-xs"
} as const

/** The key's height and text size: `sm` 18px, `default` 20px, `lg` 24px. */
export type KbdSize = keyof typeof sizes

/**
 * A key's classes, for another element that should look like a key. The
 * darker bottom edge marks it as a key without relying on colour.
 */
export const kbdVariants = (
  options: {
    /** The key's size. `default` when left out. */
    readonly size?: KbdSize | undefined
    readonly class?: string | undefined
  } = {}
): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center rounded-sm border border-b-2 bg-muted",
    "font-mono leading-none font-medium whitespace-nowrap text-muted-foreground tabular-nums",
    sizes[options.size ?? "default"],
    options.class
  )

/**
 * One key on the keyboard, drawn as a key, in help text or beside a menu
 * item: `Kbd(h).children("Esc")`. It is a `<kbd>`, read as part of the
 * sentence, and isn't focusable.
 */
export const Kbd = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The key's height and text size: `sm` 18px, `default` 20px, `lg` 24px. `default` when left out. */
    readonly size?: KbdSize | undefined
    readonly class?: string | undefined
  } = {}
) => h.kbd.class(kbdVariants(options))

/**
 * Keys pressed together, side by side: `KbdGroup(h, { keys: ["Ctrl", "K"] })`.
 * Each is its own `<kbd>`, in a `<span>` that can wrap between keys.
 */
export const KbdGroup = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The keys, in the order they are pressed, such as `["Ctrl", "K"]`. */
    readonly keys: ReadonlyArray<string>
    /** Every key's size. `default` when left out. */
    readonly size?: KbdSize | undefined
    readonly class?: string | undefined
  }
) =>
  h.span
    .class(cn("inline-flex flex-wrap items-center gap-1 align-middle", options.class))
    .children(...options.keys.map((key) => Kbd(h, { size: options.size }).children(key)))
