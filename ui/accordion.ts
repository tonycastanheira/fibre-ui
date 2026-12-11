import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { Accordion, AccordionItem } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `Accordion` passes to its `view`. */
export type AccordionParts = Component.Headless.Parts<typeof Accordion>

/** What the kit's `AccordionItem` passes to its `view`. */
export type AccordionItemParts = Component.Headless.Parts<typeof AccordionItem>

/**
 * How the items look. `default` draws a hairline between items, `card` puts
 * them all in one bordered card, and `separated` gives each item its own card.
 */
export type AccordionVariant = "default" | "card" | "separated"

/** The heading level of an item's header, from 1 to 6. */
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

const roots: Record<AccordionVariant, string> = {
  default: "",
  card: "rounded-md border bg-card",
  separated: "gap-2"
}

/**
 * The `<div>` around the items. Its `variant` reaches the items, triggers and
 * content inside it through `data-variant`, so set it here only.
 */
export const AccordionRoot = <Msg>(
  h: Html.H<Msg>,
  accordion: AccordionParts,
  options: {
    /** How the items look: `default`, `card` or `separated`. `default` when left out. */
    readonly variant?: AccordionVariant | undefined
    readonly class?: string | undefined
  } = {}
) => {
  const variant = options.variant ?? "default"
  return accordion.root(
    h.div.class(cn("group/accordion grid w-full text-[13px]", roots[variant], options.class)).attr("data-variant", variant)
  )
}

/** The `<div>` around one item's header and panel. */
export const AccordionItemRoot = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: { readonly class?: string | undefined } = {}
) =>
  item.root(h.div.class(cn(
    "group/accordion-item " +
      "group-data-[variant=default]/accordion:border-b group-data-[variant=default]/accordion:last:border-b-0 " +
      "group-data-[variant=card]/accordion:border-b group-data-[variant=card]/accordion:last:border-b-0 " +
      "group-data-[variant=separated]/accordion:rounded-md group-data-[variant=separated]/accordion:border " +
      "group-data-[variant=separated]/accordion:bg-card group-data-[variant=separated]/accordion:transition-colors " +
      "motion-reduce:transition-none group-data-[variant=separated]/accordion:data-[open]:border-foreground/25 " +
      "group-data-[variant=separated]/accordion:data-[open]:bg-muted/50",
    options.class
  )))

const headingOf = <Msg>(h: Html.H<Msg>, level: AccordionHeadingLevel) =>
  level === 1 ? h.h1 : level === 2 ? h.h2 : level === 4 ? h.h4 : level === 5 ? h.h5 : level === 6 ? h.h6 : h.h3

/**
 * The heading around the trigger: an `<h3>` unless `level` says otherwise.
 * Put the `AccordionTrigger` inside it as its only child.
 */
export const AccordionHeader = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: {
    /**
     * The heading level, so the items fit the page's outline: `2` under the
     * page's `h1`, `4` inside a section headed by an `h3`. `3` when left out.
     */
    readonly level?: AccordionHeadingLevel | undefined
    readonly class?: string | undefined
  } = {}
) => item.header(headingOf(h, options.level ?? 3).class(cn("m-0 flex text-[13px] font-medium", options.class)))

/**
 * The button that opens and closes the item. It spans the row, is at least
 * 44px tall, and ends with a chevron that points down while closed and up
 * while open, so the state shows in its shape as well as in `aria-expanded`.
 */
export const AccordionTrigger = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: { readonly class?: string | undefined } = {}
) =>
  item.trigger(h.button.attr("type", "button").class(cn(
    "flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-4 py-2.5 text-start font-medium text-foreground " +
      "transition-colors motion-reduce:transition-none hover:underline hover:underline-offset-4 hover:decoration-1 " +
      "group-data-[variant=card]/accordion:px-4 group-data-[variant=separated]/accordion:px-4 " +
      "group-data-[variant=card]/accordion:focus-visible:-outline-offset-2 group-data-[variant=separated]/accordion:focus-visible:-outline-offset-2 " +
      "group-data-[variant=card]/accordion:rounded-md group-data-[variant=separated]/accordion:rounded-md " +
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:no-underline " +
      // The chevron: two borders of a small square, turned to point down, and up while open.
      "after:size-2 after:shrink-0 after:-translate-y-0.5 after:rotate-45 after:border-r-[1.5px] after:border-b-[1.5px] " +
      "after:border-current after:text-muted-foreground after:transition-transform after:duration-200 " +
      "motion-reduce:after:transition-none data-[panel-open]:after:translate-y-0.5 data-[panel-open]:after:-rotate-135",
    options.class
  )))

/**
 * The panel. Its height grows from nothing to the kit's
 * `--accordion-panel-height` as it opens, and back as it closes. It is
 * `undefined` once closed, so chain with `?.children(...)`, and it has no
 * padding of its own: put the content in an `AccordionContent`.
 */
export const AccordionPanel = <Msg>(
  h: Html.H<Msg>,
  item: AccordionItemParts,
  options: { readonly class?: string | undefined } = {}
) =>
  item.panel(h.div.class(cn(
    "h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-standard motion-reduce:transition-none " +
      "data-[starting-style]:h-0 data-[ending-style]:h-0 [&[hidden]:not([hidden=until-found])]:hidden",
    options.class
  )))

/** The padding inside a panel, lined up with the trigger's text in every variant. */
export const AccordionContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "grid gap-2 pb-3 text-[13px] text-muted-foreground [&_p]:m-0 " +
      "group-data-[variant=card]/accordion:px-4 group-data-[variant=separated]/accordion:px-4",
    options.class
  ))
