import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Field } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The parts the kit's `Field` hands its `view`: what every part here takes after `h`. */
export type FieldParts = Component.Headless.Parts<typeof Field>

/** How a field lays out: stacked, or its text at the start and a small control at the end. */
export type FieldOrientation = "vertical" | "horizontal"

const orientations: Record<FieldOrientation, string> = {
  vertical: "grid gap-1.5",
  horizontal: "flex items-center justify-between gap-4"
}

/**
 * The box around a field's label, control, hint and error. Vertical fields
 * stack them with 6px between; horizontal ones put a `FieldContent` at the
 * start and the control at the end, for a settings row with a switch.
 */
export const FieldRoot = <Msg>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: {
    readonly class?: string | undefined
    /** `vertical`, the default, stacks everything; `horizontal` puts the text at the start and the control at the end. */
    readonly orientation?: FieldOrientation | undefined
  } = {}
) =>
  field.root(
    h.div
      .attr("data-orientation", options.orientation ?? "vertical")
      .class(cn("w-full min-w-0", orientations[options.orientation ?? "vertical"], options.class))
  )

/** The label and hint of a horizontal field, kept in one column so they wrap together. */
export const FieldContent = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.div.class(cn("grid min-w-0 flex-1 gap-0.5", options.class))

const labelText =
  "w-fit text-[13px] leading-snug font-medium text-foreground " +
  "data-[disabled]:opacity-50 data-[invalid]:text-destructive"

/**
 * The field's visible name, a `<label>` pointing at its control, so pressing
 * it focuses the control. It turns the destructive colour while the field is
 * invalid; `FieldError` says why in words.
 */
export const FieldLabel = <Msg>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: { readonly class?: string | undefined } = {}
) => field.label(h.label.class(cn(labelText, options.class)))

/**
 * The visible name of a field drawn with `field.group`, such as a range
 * slider's: the group points at it with `aria-labelledby`.
 */
export const FieldLegend = <Msg>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: { readonly class?: string | undefined } = {}
) => field.legend(h.div.class(cn(labelText, options.class)))

/**
 * A hint under the control, read after its name. Pass `described: true` in the
 * field's props whenever you draw it.
 */
export const FieldDescription = <Msg>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: { readonly class?: string | undefined } = {}
) => field.description(h.p.class(cn("m-0 text-xs leading-normal text-muted-foreground data-[disabled]:opacity-50", options.class)))

/**
 * The reason a field is invalid, with `role="alert"`, so it's read out as it
 * appears. It is `undefined` while the field is valid or disabled, so chain
 * `?.children(message)`.
 */
export const FieldError = <Msg>(
  h: Html.H<Msg>,
  field: FieldParts,
  options: { readonly class?: string | undefined } = {}
) => field.error(h.div.class(cn("text-xs leading-normal font-medium text-destructive", options.class)))
