import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Checkbox } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Checkbox` gives its `view`: the parts and the resolved state. */
export type CheckboxParts = Component.Headless.Parts<typeof Checkbox>

/**
 * The box itself, drawn on the kit's `root`: a 16px square with a hairline
 * border that fills with the brand colour when ticked or mixed. Its press
 * area reaches 24px, so it is easy to hit. Put `CheckboxIndicator` inside
 * it: `CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))`.
 */
export const CheckboxRoot = <Msg>(h: Html.H<Msg>, checkbox: CheckboxParts, options: { readonly class?: string | undefined } = {}) =>
  checkbox.root(
    h.button.class(cn(
      "relative my-0.5 inline-grid size-4 shrink-0 place-items-center rounded-xs border border-input bg-background text-brand-foreground " +
        "shadow-sm transition-colors after:absolute after:-inset-[5px] motion-reduce:transition-none " +
        "hover:border-muted-foreground data-checked:border-brand data-checked:bg-brand data-indeterminate:border-brand data-indeterminate:bg-brand " +
        "aria-invalid:border-destructive disabled:opacity-50 data-readonly:cursor-default",
      options.class
    ))
  )

/**
 * The mark inside the box: a tick while ticked, a dash while mixed, and
 * nothing while unticked. It is hidden from screen readers, which hear the
 * state from the box.
 */
export const CheckboxIndicator = <Msg>(h: Html.H<Msg>, checkbox: CheckboxParts, options: { readonly class?: string | undefined } = {}) =>
  checkbox.indicator(
    h.span.class(cn("pointer-events-none grid place-items-center data-unchecked:hidden [&_svg]:size-3", options.class))
  ).children(
    checkbox.indeterminate
      ? h.svg.attrs({ viewBox: "0 0 16 16", fill: "none" }).children(
        h.path.attrs({ d: "M4 8h8", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
      )
      : checkbox.checked
      ? h.svg.attrs({ viewBox: "0 0 16 16", fill: "none" }).children(
        h.path.attrs({
          d: "M3.5 8.5l3 3 6-7",
          stroke: "currentColor",
          "stroke-width": "2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      )
      : ""
  )

/**
 * A `<label>` around a checkbox and its text, so the text names the box and
 * a press on the text ticks it. The text turns muted while the box is
 * disabled.
 */
export const CheckboxLabel = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.label.class(cn(
    "inline-flex items-start gap-2 text-[13px] leading-5 text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground",
    options.class
  ))
