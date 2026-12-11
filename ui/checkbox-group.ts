import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { CheckboxGroup } from "effect/ui/kit"
import { cn } from "#lib/cn"
import type { CheckboxParts } from "#ui/checkbox"

/** What the kit's `CheckboxGroup` gives its `view`. */
export type CheckboxGroupParts = Component.Headless.Parts<typeof CheckboxGroup>

const orientations = {
  vertical: "flex flex-col gap-2.5",
  horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2.5"
} as const

/**
 * The group, drawn on the kit's `root`, which makes it a `group`. Name it by
 * chaining `aria-labelledby` with the id of a `CheckboxGroupLegend`.
 */
export const CheckboxGroupRoot = <Msg>(
  h: Html.H<Msg>,
  group: CheckboxGroupParts,
  options: {
    /** `vertical`, the default, stacks the checkboxes. `horizontal` puts them in a row that wraps on a narrow screen. */
    readonly orientation?: keyof typeof orientations | undefined
    readonly class?: string | undefined
  } = {}
) => group.root(h.div.class(cn(orientations[options.orientation ?? "vertical"], options.class)))

/** The group's heading. Give it an `id` and point the root's `aria-labelledby` at it. */
export const CheckboxGroupLegend = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("text-[13px] font-medium text-foreground", options.class))

/**
 * One row: a `<label>` around a checkbox and its text, so a press on the
 * text ticks it. The text turns muted while the checkbox is disabled.
 */
export const CheckboxGroupItem = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label.class(cn(
    "inline-flex items-start gap-2 text-[13px] leading-5 text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground",
    options.class
  ))

/** The members under a parent checkbox, indented so they read as its children. */
export const CheckboxGroupMembers = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("flex flex-col gap-2.5 ps-6", options.class))

/**
 * A checkbox drawn as a pill with its text inside, for filters and tags:
 * `Checkbox(h, { props: { value }, view: (checkbox) => CheckboxGroupChip(h, checkbox).children("Open") })`.
 * Ticked, it shows a tick before the text and a brand border as well as the
 * fill, so the state doesn't rest on colour alone.
 */
export const CheckboxGroupChip = <Msg>(h: Html.H<Msg>, checkbox: CheckboxParts, options: { readonly class?: string | undefined } = {}) =>
  checkbox.root(
    h.button.class(cn(
      "inline-flex h-7.5 items-center gap-1.5 rounded-full border bg-background px-3 text-[13px] font-medium text-foreground " +
        "transition-colors motion-reduce:transition-none hover:bg-accent " +
        "data-checked:border-brand data-checked:bg-brand-soft data-checked:text-brand-soft-foreground " +
        "data-indeterminate:border-brand data-indeterminate:bg-brand-soft data-indeterminate:text-brand-soft-foreground " +
        "disabled:opacity-50",
      options.class
    )).children(
      checkbox.indicator(h.span.class("grid place-items-center data-unchecked:hidden [&_svg]:size-3.5")).children(
        h.svg.attrs({ viewBox: "0 0 16 16", fill: "none" }).children(
          h.path.attrs({
            d: checkbox.indeterminate ? "M4 8h8" : "M3.5 8.5l3 3 6-7",
            stroke: "currentColor",
            "stroke-width": "2",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          })
        )
      )
    )
  )
