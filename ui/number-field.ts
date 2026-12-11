import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { InputElement, NumberField } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The parts the kit's `NumberField` hands its `view`: what the parts here take after `h`. */
export type NumberFieldParts = Component.Headless.Parts<typeof NumberField>

/** Where the step buttons sit: either side of the input, or stacked after it. */
export type NumberFieldVariant = "default" | "stacked"

// A 16px line icon, hidden from screen readers: the button carries the name.
const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

const paths = {
  minus: "M3.5 8h9",
  plus: "M8 3.5v9M3.5 8h9",
  up: "M4.5 10l3.5-3.5 3.5 3.5",
  down: "M4.5 6l3.5 3.5 3.5-3.5",
  scrub: "M1.5 8h13M4.5 5L1.5 8l3 3M11.5 5l3 3-3 3"
} as const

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
  stacked: "[&>input]:text-start"
}

/**
 * The 34px box, `role="group"`, around the input and its step buttons. Focus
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
 * its job. The kit names it "Decrease"; chain an `aria-label` to translate it.
 * At the lowest value it fades but stays in place.
 */
export const NumberFieldDecrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: { readonly class?: string | undefined } = {}
) =>
  numberField.decrement({
    element: h.button.class(cn(stepButton, "w-8 border-e", options.class)).children(icon(h, paths.minus))
  })

/**
 * The plus button, after the input. It isn't a Tab stop: `ArrowUp` does its
 * job. The kit names it "Increase"; chain an `aria-label` to translate it. At
 * the highest value it fades but stays in place.
 */
export const NumberFieldIncrement = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: { readonly class?: string | undefined } = {}
) =>
  numberField.increment({
    element: h.button.class(cn(stepButton, "w-8 border-s", options.class)).children(icon(h, paths.plus))
  })

/**
 * Plus over minus, stacked after the input in a `stacked` group. Each is 24px
 * wide and half the group's height, under the 24px target size, so prefer the
 * default buttons on touch screens.
 */
export const NumberFieldSteppers = <Msg>(
  h: Html.H<Msg>,
  numberField: NumberFieldParts,
  options: { readonly class?: string | undefined } = {}
) =>
  h.div.class(cn("flex w-6 shrink-0 flex-col border-s", options.class)).children(
    numberField.increment({ element: h.button.class(cn(stepButton, "flex-1")).children(icon(h, paths.up)) }),
    numberField.decrement({ element: h.button.class(cn(stepButton, "flex-1 border-t")).children(icon(h, paths.down)) })
  )

/** A small two-headed arrow for a scrub area or its cursor, hidden from screen readers. */
export const NumberFieldScrubIcon = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => icon(h, paths.scrub).attr("class", cn("size-4", options.class))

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
