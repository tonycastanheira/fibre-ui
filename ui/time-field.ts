import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { TimeField } from "effect/ui/kit"
import { dateFieldVariants } from "#ui/date-field"
import { cn } from "#lib/cn"

/** What the kit's `TimeField` hands its `view`: the parts `TimeFieldInput` draws. */
export type TimeFieldParts = Component.Headless.Parts<typeof TimeField>

/** The field's height, width and text size: `sm` 28px by 104px, `default` 34px by 128px, `lg` 40px by 152px. */
export type TimeFieldSize = "sm" | "default" | "lg"

const widths: Record<TimeFieldSize, string> = {
  sm: "w-26",
  default: "w-32",
  lg: "w-38"
}

/**
 * The classes of a flat text input sized for a time of day: the date
 * field's look, narrower.
 */
export const timeFieldVariants = (
  options: { readonly size?: TimeFieldSize | undefined; readonly class?: string | undefined } = {}
): string => dateFieldVariants({ size: options.size, class: cn(widths[options.size ?? "default"], options.class) })

/**
 * A text input for a time of day in the locale's clock, such as `hh:mm am`,
 * which is also its placeholder. It also reads 24-hour `H:mm`. It commits
 * on Enter or when focus leaves; text that isn't a time stays for
 * correction on Enter and reverts on blur. It has no name of its own: draw
 * it on a `Field`'s control with a label, point a `<label for>` at it, or
 * chain an `aria-label`.
 */
export const TimeFieldInput = <Msg>(
  h: Html.H<Msg>,
  timeField: TimeFieldParts,
  options: {
    /** Its height, width and text size. `default` when left out. */
    readonly size?: TimeFieldSize | undefined
    readonly class?: string | undefined
    /** The `<input>` to draw on, such as `field.control(h.input)` inside a `Field`. `h.input` when left out. */
    readonly element?: Html.H<Msg>["input"] | undefined
  } = {}
) =>
  timeField.input(
    (options.element ?? h.input)
      .class(timeFieldVariants({ size: options.size, class: options.class }))
      .attrs({ placeholder: timeField.pattern })
  )
