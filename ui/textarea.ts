import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** How roomy a textarea is: its text size, padding and minimum height. */
export type TextareaSize = "sm" | "default" | "lg"

/** The options `Textarea` and `textareaVariants` share. */
export interface TextareaOptions {
  /** The text size, padding and minimum height: `sm` 56px, `default` 72px, `lg` 104px. `default` when left out. */
  readonly size?: TextareaSize | undefined
  /**
   * Grow with the text instead of scrolling, in browsers that support
   * `field-sizing`. Add a `max-h-*` class so a long text still scrolls.
   */
  readonly autoResize?: boolean | undefined
  readonly class?: string | undefined
}

const sizes: Record<TextareaSize, string> = {
  sm: "min-h-14 px-2 py-1.5 text-xs",
  default: "min-h-18 px-2.5 py-2 text-[13px]",
  lg: "min-h-26 px-3 py-2.5 text-sm"
}

/**
 * The classes of a textarea, for a `<textarea>` drawn by another component,
 * such as a chat composer.
 */
export const textareaVariants = (options: TextareaOptions = {}): string =>
  cn(
    "flex w-full min-w-0 rounded-md border border-input bg-background leading-relaxed text-foreground " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
      "placeholder:text-muted-foreground focus-visible:border-ring " +
      "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-destructive " +
      "[&:read-only:not(:disabled)]:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
    sizes[options.size ?? "default"],
    options.autoResize === true ? "field-sizing-content resize-none overflow-y-auto" : "resize-y",
    options.class
  )

/**
 * A native multi-line text field, flat with a hairline border. Chain the
 * value and the handler yourself: `.value(model.text)` and
 * `.on("input", ({ value }) => …)`. Name it with a `<label for>` or a
 * `Field`; `Enter` adds a line and never submits.
 */
export const Textarea = <Msg>(h: Html.H<Msg>, options: TextareaOptions = {}) =>
  h.textarea.class(textareaVariants(options))
