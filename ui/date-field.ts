import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { DateField } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `DateField` hands its `view`: the parts `DateFieldInput` draws. */
export type DateFieldParts = Component.Headless.Parts<typeof DateField>

/** The field's height, width and text size: `sm` 28px by 144px, `default` 34px by 176px, `lg` 40px by 208px. */
export type DateFieldSize = "sm" | "default" | "lg"

const sizes: Record<DateFieldSize, string> = {
  sm: "h-7 w-36 px-2 text-xs",
  default: "h-8.5 w-44 px-2.5 text-[13px]",
  lg: "h-10 w-52 px-3 text-sm"
}

/**
 * The letters that stand for each part of a date in the placeholder, such as
 * `dd/mm/yyyy`. Pass any of them as `labels` to translate them: Portuguese
 * writes the year `aaaa`.
 */
export type DateFieldLabels = {
  readonly day: string
  readonly month: string
  readonly year: string
}

/** The English defaults. */
export const dateFieldLabels: DateFieldLabels = {
  day: "dd",
  month: "mm",
  year: "yyyy"
}

const parts: Readonly<Record<string, keyof DateFieldLabels>> = { dd: "day", mm: "month", yyyy: "year" }

/**
 * The kit's pattern, such as `dd/mm/yyyy`, with each part's letters taken
 * from `labels`. The order and separators stay the locale's.
 */
export const datePattern = (options: {
  /** The kit's `pattern`, from a `DateField` or `DatePicker`. */
  readonly pattern: string
  /** The letters for each part. English when left out. */
  readonly labels?: Partial<DateFieldLabels> | undefined
}): string => {
  const labels = { ...dateFieldLabels, ...options.labels }
  return options.pattern.replace(/yyyy|mm|dd/g, (part) => {
    const key = parts[part]
    return key === undefined ? part : labels[key]
  })
}

/**
 * The classes of a flat text input sized for dates: a hairline border on
 * the background, a red border when a `Field` marks it invalid, and a muted
 * fill when read-only or disabled. `#ui/date-picker` and `#ui/time-field`
 * use it too.
 */
export const dateFieldVariants = (
  options: { readonly size?: DateFieldSize | undefined; readonly class?: string | undefined } = {}
): string =>
  cn(
    "min-w-0 rounded-md border border-input bg-background tabular-nums text-foreground " +
      "transition-colors motion-reduce:transition-none placeholder:text-muted-foreground " +
      "hover:border-ring/60 aria-invalid:border-destructive data-[invalid]:border-destructive " +
      "data-[readonly]:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
    sizes[options.size ?? "default"],
    options.class
  )

/**
 * A text input for a date in the locale's order, such as `dd/mm/yyyy`,
 * which is also its placeholder. It commits on Enter or when focus leaves;
 * text that isn't a date stays for correction on Enter and reverts on blur.
 * It has no name of its own: draw it on a `Field`'s control with a label,
 * point a `<label for>` at it, or chain an `aria-label`.
 */
export const DateFieldInput = <Msg>(
  h: Html.H<Msg>,
  dateField: DateFieldParts,
  options: {
    /** Its height, width and text size. `default` when left out. */
    readonly size?: DateFieldSize | undefined
    readonly class?: string | undefined
    /** The `<input>` to draw on, such as `field.control(h.input)` inside a `Field`. `h.input` when left out. */
    readonly element?: Html.H<Msg>["input"] | undefined
    /** The letters for each part of the placeholder, such as a translation. See `DateFieldLabels`. Set the kit's `locale` for the order. */
    readonly labels?: Partial<DateFieldLabels> | undefined
  } = {}
) =>
  dateField.input(
    (options.element ?? h.input)
      .class(dateFieldVariants({ size: options.size, class: options.class }))
      .attrs({ placeholder: datePattern({ pattern: dateField.pattern, labels: options.labels }) })
  )
