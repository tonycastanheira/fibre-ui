import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Collapsible } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { ChevronDown } from "lucide"
import { Icon } from "#ui/icon"

/** What the kit's `Collapsible` passes to its `view`. */
export type CollapsibleParts = Component.Headless.Parts<typeof Collapsible>

/**
 * How the trigger looks. `row` is a full-width row with a chevron at its end,
 * `icon` a square button for an icon alone, and `link` quiet brand-coloured text.
 */
export type CollapsibleTriggerVariant = "row" | "icon" | "link"

/** The `<div>` around the trigger and the panel. It adds no styles but yours. */
export const CollapsibleRoot = <Msg>(
  h: Html.H<Msg>,
  collapsible: CollapsibleParts,
  options: { readonly class?: string | undefined } = {}
) => collapsible.root(h.div.class(cn("grid", options.class)))

const triggers: Record<CollapsibleTriggerVariant, string> = {
  row: "flex min-h-8.5 w-full items-center justify-between gap-2 rounded-md px-2.5 text-start text-[13px] font-medium " +
    "hover:bg-accent hover:text-accent-foreground",
  icon: "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground " +
    "hover:bg-accent hover:text-accent-foreground data-[panel-open]:text-foreground [&_svg]:size-4",
  link: "relative inline-flex min-h-6 items-center gap-1 justify-self-start rounded-xs text-[13px] font-medium text-brand " +
    "underline-offset-4 hover:underline after:absolute after:-inset-y-1 after:-inset-x-1"
}

/**
 * The `<button>` that opens and closes the panel. The kit sets
 * `aria-expanded` and `aria-controls`; a disabled collapsible dims it.
 */
export const CollapsibleTrigger = <Msg>(
  h: Html.H<Msg>,
  collapsible: CollapsibleParts,
  options: {
    /** `row`, `icon` or `link`. `row` when left out. Give an `icon` trigger an `aria-label`. */
    readonly variant?: CollapsibleTriggerVariant | undefined
    readonly class?: string | undefined
  } = {}
) =>
  collapsible.trigger(h.button.attr("type", "button").class(cn(
    "cursor-pointer transition-colors motion-reduce:transition-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    triggers[options.variant ?? "row"],
    options.class
  ))).children(
    // A row ends with a chevron, pointing to the end while closed and down
    // while open. It comes first so your `.children(...)` follow it;
    // `order-last` draws it at the end.
    (options.variant ?? "row") === "row"
      ? Icon(h, { icon: ChevronDown, class: "order-last size-3.5 text-muted-foreground duration-200 -rotate-90 transition-transform motion-reduce:transition-none rtl:rotate-90 [[data-panel-open]>&]:rotate-0 rtl:[[data-panel-open]>&]:rotate-0" })
      : undefined
  )

/**
 * The panel. Its height grows from nothing to the kit's
 * `--collapsible-panel-height` as it opens, and back as it closes. It is
 * `undefined` once closed, so chain with `?.children(...)`. Put padding on
 * its children, not on it.
 */
export const CollapsiblePanel = <Msg>(
  h: Html.H<Msg>,
  collapsible: CollapsibleParts,
  options: { readonly class?: string | undefined } = {}
) =>
  collapsible.panel(h.div.class(cn(
    "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-standard motion-reduce:transition-none " +
      "data-[starting-style]:h-0 data-[ending-style]:h-0 [&[hidden]:not([hidden=until-found])]:hidden",
    options.class
  )))
