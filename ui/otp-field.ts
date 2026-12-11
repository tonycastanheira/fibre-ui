import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, OTPField } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The parts the kit's `OTPField` hands its `view`: what `OTPFieldRoot` and `OTPFieldInput` take after `h`. */
export type OTPFieldParts = Component.Headless.Parts<typeof OTPField>

/** How big each slot is: 36 by 40px, or 44 by 48px. */
export type OTPFieldSize = "default" | "lg"

/** Every piece of text the field says to a screen reader. */
export type OTPFieldLabels = {
  /**
   * Names a slot from its place, already written for the locale, such as
   * "Code 2 of 6". Given in `labels`, it is the slot's whole name, so put the
   * field's name in it. Left out, the kit names the slot by the field's name
   * and the English place, as this default does.
   */
  readonly slot: (options: { readonly position: string; readonly count: string }) => string
}

/** The English default: the place the kit adds after the field's name. */
export const otpFieldLabels: OTPFieldLabels = {
  slot: ({ count, position }) => `${position} of ${count}`
}

const sizes: Record<OTPFieldSize, string> = {
  default: "h-10 w-9 text-base",
  lg: "h-12 w-11 text-lg"
}

/**
 * The row of slots, `role="group"`. Name it with a `<label for>` pointing at
 * the kit's `id` prop, an `aria-label`, or a `Field`'s legend; each slot is
 * then named by that and its place, such as "2 of 6".
 */
export const OTPFieldRoot = <Msg>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: {
    readonly class?: string | undefined
    /** The element to draw the row on, such as `field.group(h.div)` inside a `Field`. `h.div` when left out. */
    readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  } = {}
) => otpField.root((options.element ?? h.div).class(cn("flex w-fit items-center gap-2", options.class)))

/** A few slots kept together, such as the first three of six, 4px apart. */
export const OTPFieldGroup = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.div.class(cn("flex items-center gap-1", options.class))

/**
 * One slot: a one-character input with its figure centred, in 16px text or
 * larger so phones don't zoom. The focused slot gets the focus ring and a
 * brand caret; an invalid one a thicker red border.
 */
export const OTPFieldInput = <Msg>(
  h: Html.H<Msg>,
  otpField: OTPFieldParts,
  options: {
    readonly class?: string | undefined
    /** The slot's place in the code, from 0. Draw each index once. */
    readonly index: number
    /** `default` is 36px wide and 40px tall; `lg` 44px wide and 48px tall. */
    readonly size?: OTPFieldSize | undefined
    /** The `<input>` to draw the slot on, such as `field.member(h.input)` inside a `Field`. `h.input` when left out. */
    readonly element?: InputElement<Msg> | undefined
    /** The slot's name in another language, as `slot`, which then names it on its own: put the field's name in it. Left out, the kit names the slot in English. */
    readonly labels?: Partial<OTPFieldLabels> | undefined
    /** A BCP 47 tag, such as "pt-BR", for writing the place's numbers in `labels.slot`. The browser's when left out. */
    readonly locale?: string | undefined
  }
) => {
  const slot = options.labels?.slot
  const number = new Intl.NumberFormat(options.locale)
  const element = options.element ?? h.input
  return otpField.input({
    element: (slot === undefined
      ? element
      : element.attr("aria-label", slot({ position: number.format(options.index + 1), count: number.format(otpField.length) })))
      .class(cn(
        "min-w-0 rounded-md border border-input bg-background p-0 text-center font-medium text-foreground tabular-nums caret-brand " +
          "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
          "focus-visible:border-ring " +
          "aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-destructive " +
          "data-[readonly]:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
        sizes[options.size ?? "default"],
        options.class
      )),
    index: options.index
  })
}

/** A short dash between two groups of slots. Decoration, hidden from screen readers. */
export const OTPFieldSeparator = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.span.attr("aria-hidden", "true").class(cn("h-0.5 w-2.5 shrink-0 rounded-full bg-muted-foreground", options.class))
