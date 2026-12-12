import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, NumberField } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { ChevronDown, ChevronUp, Minus, MoveHorizontal, Plus } from "lucide"
import { Icon } from "#ui/icon"

/** The parts the kit's `NumberField` hands its `view`: what the parts here take after `h`. */
export type NumberFieldParts = Component.Headless.Parts<typeof NumberField>

/** Where the step buttons sit: either side of the input, or stacked after it. */
export type NumberFieldVariant = "default" | "stacked"

/**
 * Every piece of text the field says to a screen reader: the step buttons'
 * names. The number itself is written by the kit for its `locale` prop.
 */
export type NumberFieldLabels = {
  /** Names the minus button. */
  readonly decrease: string
  /** Names the plus button. */
  readonly increase: string
}

/** The English defaults, the names the kit gives the buttons. */
export const numberFieldLabels: NumberFieldLabels = {
  decrease: "Decrease",
  increase: "Increase"
}

const stepButton =
  "inline-flex shrink-0 items-center justify-center text-muted-foreground " +
  "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
  "hover:bg-accent hover:text-foreground data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent " +
  "data-[disabled]:hover:text-muted-foreground [&_svg]:size-3.5"

/**
 * The element around the whole number field, which also holds the hidden
 * input the form submits. A column with 6px between the label and the group.
 */
export const NumberFieldRoot = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    readonly class?: string | undefined
    /** The element to use as the root, such as `field.root(h.div)` inside a `Field`. `h.div` when left out. */
    readonly element?: ReturnType<Html.H<Msg>["div"]["attr"]> | undefined
  } = {}
) => numberField.root((options.element ?? h.div).class(cn("grid w-fit gap-1.5", options.class)))

/**
 * A `<label>` for a number field drawn without a `Field`. Chain `for` with the
 * input's `id`. It fades while the field is disabled.
 */
export const NumberFieldLabel = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: { readonly class?: string | undefined } = {}
) =>
  h.label
    .attr("data-disabled", numberField.disabled ? "" : undefined)
    .class(cn("w-fit text-[13px] leading-snug font-medium text-foreground data-[disabled]:opacity-50", options.class))

const groupVariants: Record<NumberFieldVariant, string> = {
  default: "",
  // As tall as the two 24px steppers, so each meets the 24px target size.
  stacked: "h-auto [&>input]:text-start"
}

/**
 * The 34px box, `role="group"`, around the input and its step buttons; 50px
 * at `variant: "stacked"`, to fit two 24px steppers. Focus
 * in the input rings the whole box, and an invalid input turns its border red
 * and thicker.
 */
export const NumberFieldGroup = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    readonly class?: string | undefined
    /** `default` puts minus before the input and plus after it; `stacked` is an input followed by `NumberFieldSteppers`, its text at the start. */
    readonly variant?: NumberFieldVariant | undefined
  } = {}
) =>
  numberField.group(
    h.div.attr("data-variant", options.variant ?? "default").class(cn(
      "inline-flex h-8.5 w-fit items-stretch overflow-hidden rounded-md border border-input bg-background text-[13px] " +
        "transition-colors duration-(--duration-fast) motion-reduce:transition-none " +
        "has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 " +
        "has-[input:focus-visible]:outline-ring " +
        "has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-1 has-[input[aria-invalid=true]]:ring-destructive " +
        "data-[disabled]:opacity-50 data-[readonly]:bg-muted",
      groupVariants[options.variant ?? "default"],
      options.class
    ))
  )

/**
 * The text input that shows the number, 88px wide with its figures lined up.
 * The arrow keys step it. Name it with `field.control` and a `FieldLabel`, or
 * an `id` and a `NumberFieldLabel`.
 */
export const NumberFieldInput = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    readonly class?: string | undefined
    /** The `<input>` to draw on: `field.control(h.input)` in a `Field`, or `h.input.attr("id", …)` for a `NumberFieldLabel`. `h.input` when left out. */
    readonly element?: InputElement<Msg> | undefined
  } = {}
) =>
  numberField.input(
    (options.element ?? h.input).class(cn(
      "w-22 min-w-0 border-0 bg-transparent px-2 text-center text-foreground tabular-nums outline-none " +
        "placeholder:text-muted-foreground disabled:cursor-not-allowed",
      options.class
    ))
  )

/**
 * The minus button, before the input. It isn't a Tab stop: `ArrowDown` does
 * its job. It is named "Decrease"; pass `labels` to translate it. At the
 * lowest value it fades but stays in place.
 */
export const NumberFieldDecrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    /** The button's name in another language. Falls back to the English default in `numberFieldLabels`. */
    readonly labels?: Partial<NumberFieldLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  numberField.decrement({
    element: h.button
      .class(cn(stepButton, "w-8 border-e", options.class))
      .attr("aria-label", options.labels?.decrease ?? numberFieldLabels.decrease)
      .children(Icon(h, { icon: Minus }))
  })

/**
 * The plus button, after the input. It isn't a Tab stop: `ArrowUp` does its
 * job. It is named "Increase"; pass `labels` to translate it. At the highest
 * value it fades but stays in place.
 */
export const NumberFieldIncrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    /** The button's name in another language. Falls back to the English default in `numberFieldLabels`. */
    readonly labels?: Partial<NumberFieldLabels> | undefined
    readonly class?: string | undefined
  } = {}
) =>
  numberField.increment({
    element: h.button
      .class(cn(stepButton, "w-8 border-s", options.class))
      .attr("aria-label", options.labels?.increase ?? numberFieldLabels.increase)
      .children(Icon(h, { icon: Plus }))
  })

/**
 * Plus over minus, stacked after the input in a `stacked` group. Each is 24px
 * square, the WCAG 2.5.8 target size, so the group is 50px tall. The default
 * buttons are larger, so prefer them on touch screens.
 */
export const NumberFieldSteppers = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    /** The buttons' names in another language. Each falls back to its English default in `numberFieldLabels`. */
    readonly labels?: Partial<NumberFieldLabels> | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const labels = { ...numberFieldLabels, ...options.labels }
  // 25px: its 1px border and a 24px button.
  return h.div.class(cn("flex w-[25px] shrink-0 flex-col border-s", options.class)).children(
    numberField.increment({
      element: h.button.class(cn(stepButton, "h-6")).attr("aria-label", labels.increase).children(Icon(h, { icon: ChevronUp }))
    }),
    numberField.decrement({
      element: h.button.class(cn(stepButton, "h-6 border-t")).attr("aria-label", labels.decrease).children(Icon(h, { icon: ChevronDown }))
    })
  )
}

/** A small two-headed arrow for a scrub area or its cursor, hidden from screen readers. */
export const NumberFieldScrubIcon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => Icon(h, { icon: MoveHorizontal, class: options.class })

/**
 * An area, usually the label, that changes the value when dragged across. It
 * can't be reached by keyboard, so it must never be the only way to change the
 * value.
 */
export const NumberFieldScrubArea = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: {
    readonly class?: string | undefined
    /** Which way a drag changes the value: `horizontal` or `vertical`. `horizontal` when left out. */
    readonly direction?: "horizontal" | "vertical" | undefined
  } = {}
) =>
  numberField.scrubArea({
    element: h.span.class(cn(
      "inline-flex w-fit items-center gap-1",
      options.direction === "vertical" ? "cursor-ns-resize" : "cursor-ew-resize",
      options.class
    )),
    direction: options.direction
  })

/**
 * What stands in for the pointer while a drag holds the pointer lock: the
 * scrub arrow, by default. `undefined` at any other time, so chain with `?.`.
 */
export const NumberFieldScrubAreaCursor = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: { readonly class?: string | undefined } = {}
) =>
  numberField.scrubAreaCursor(
    h.span
      .class(cn("m-0 overflow-visible border-0 bg-transparent p-0 text-foreground drop-shadow-sm", options.class))
      .children(NumberFieldScrubIcon(h))
  )
