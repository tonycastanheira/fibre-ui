import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { RadioGroup } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `RadioGroup` gives its `view`. */
export type RadioGroupParts = Component.Headless.Parts<typeof RadioGroup>

const orientations = {
  vertical: "grid gap-2.5",
  horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2.5"
} as const

/**
 * The group, drawn on the kit's `root`, which makes it a `radiogroup` with
 * one Tab stop and arrow-key movement. Name it by chaining
 * `aria-labelledby` with the id of a `RadioGroupLegend`.
 */
export const RadioGroupRoot = <Msg>(
  h: Html.H<Msg>,
  group: RadioGroupParts,
  options: {
    /** `vertical`, the default, stacks the radios. `horizontal` puts them in a row that wraps. The arrow keys work the same in both. */
    readonly orientation?: keyof typeof orientations | undefined
    readonly class?: string | undefined
  } = {}
) => group.root(h.div.class(cn(orientations[options.orientation ?? "vertical"], options.class)))

/**
 * One radio: a 16px circle with a hairline border whose press area reaches
 * 24px. Picked, its border turns the brand colour and `RadioGroupIndicator`
 * shows a dot inside. In an invalid group the border turns the destructive
 * colour.
 */
export const RadioGroupRadio = <Msg>(
  h: Html.H<Msg>,
  group: RadioGroupParts,
  options: {
    /** The `value` of this radio's entry in the group's `items`. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  group.radio({
    element: h.button.class(cn(
      "relative my-0.5 inline-grid size-4 shrink-0 place-items-center rounded-full border border-input bg-background shadow-sm " +
        "transition-colors after:absolute after:-inset-[5px] motion-reduce:transition-none hover:border-muted-foreground " +
        "data-checked:border-brand in-[[aria-invalid=true]]:border-destructive disabled:opacity-50 data-readonly:cursor-default",
      options.class
    )),
    value: options.value
  })

/**
 * The dot inside a picked radio. It grows in when the radio is picked and
 * shrinks away when another is, and is hidden from screen readers.
 */
export const RadioGroupIndicator = <Msg>(
  h: Html.H<Msg>,
  group: RadioGroupParts,
  options: {
    /** The same `value` as the radio it sits in. */
    readonly value: string
    readonly class?: string | undefined
  }
) =>
  group.indicator({
    element: h.span.class(cn(
      "pointer-events-none size-2 rounded-full bg-brand transition-transform motion-reduce:transition-none " +
        "data-starting-style:scale-0 data-ending-style:scale-0",
      options.class
    )),
    value: options.value
  })

/** The group's heading. Give it an `id` and point the root's `aria-labelledby` at it. */
export const RadioGroupLegend = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("text-[13px] font-medium text-foreground", options.class))

/**
 * A `<label>` around a radio and its text, so the text names the radio and a
 * press on the text picks it. The text turns muted while the radio is
 * disabled.
 */
export const RadioGroupLabel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label.class(cn(
    "inline-flex items-start gap-2 text-[13px] leading-5 text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground",
    options.class
  ))
