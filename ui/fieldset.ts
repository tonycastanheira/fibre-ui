import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Fieldset } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** The parts the kit's `Fieldset` hands its `view`: what `FieldsetRoot` and `FieldsetLegend` take after `h`. */
export type FieldsetParts = Component.Headless.Parts<typeof Fieldset>

/** How a fieldset looks: bare, or a bordered card. */
export type FieldsetVariant = "default" | "card"

const variants: Record<FieldsetVariant, string> = {
  default: "border-0 p-0",
  card: "rounded-md border bg-card p-5"
}

/**
 * A native `<fieldset>` named by its `FieldsetLegend`, holding several fields
 * in one column with 16px between them. Disabling it disables every control
 * inside.
 */
export const FieldsetRoot = <Msg>(
  h: Html.H<Msg>,
  fieldset: FieldsetParts,
  options: {
    readonly class?: string | undefined
    /** `default` has no border or padding; `card` draws a hairline border and the card background, with 20px of padding. */
    readonly variant?: FieldsetVariant | undefined
  } = {}
) =>
  fieldset.root(
    h.fieldset.class(cn("m-0 grid w-full min-w-0 gap-4", variants[options.variant ?? "default"], options.class))
  )

/**
 * The group's name, which the fieldset points at with `aria-labelledby`.
 * Always draw it. It fades while the fieldset is disabled.
 */
export const FieldsetLegend = <Msg>(
  h: Html.H<Msg>,
  fieldset: FieldsetParts,
  options: { readonly class?: string | undefined } = {}
) =>
  fieldset.legend(
    h.div.class(cn("text-sm leading-snug font-semibold text-foreground data-[disabled]:opacity-50", options.class))
  )

/**
 * A sentence about the group under its legend. It isn't linked for you: give
 * it an `id` and chain the same id as `aria-describedby` on `FieldsetRoot`.
 */
export const FieldsetDescription = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) => h.p.class(cn("m-0 mt-0.5 text-[13px] leading-normal text-muted-foreground", options.class))
