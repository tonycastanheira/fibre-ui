import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** Its surface: card background and border, border only, or muted background. */
export type CardVariant = "default" | "outline" | "muted"

/** Its spacing: `sm` tightens every part inside. */
export type CardSize = "default" | "sm"

const variants: Record<CardVariant, string> = {
  default: "border bg-card",
  outline: "border bg-transparent",
  muted: "bg-muted"
}

/** The card's classes, to style another element as one, such as a link that is a whole card. */
export const cardVariants = (
  options: { readonly class?: string | undefined; readonly variant?: CardVariant | undefined; readonly size?: CardSize | undefined } = {}
): string =>
  cn(
    "group/card flex min-w-0 flex-col gap-5 rounded-md py-5 text-[13px] text-foreground",
    options.size === "sm" && "gap-4 py-4",
    variants[options.variant ?? "default"],
    options.class
  )

/**
 * A box that groups a heading, content and actions, such as a plan or a
 * project. A `<div>` with no role. The parts inside follow its `size`.
 */
export const Card = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** `default` has the card background and a border; `outline` a border only; `muted` the muted background and no border. `default` when left out. */
    readonly variant?: CardVariant | undefined
    /** `sm` tightens the gaps and padding of every part inside. `default` when left out. */
    readonly size?: CardSize | undefined
  } = {}
) => h.div.class(cardVariants(options)).attr("data-size", options.size ?? "default")

/** The title and description, with `CardAction` in the top end corner when there is one. */
export const CardHeader = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "grid auto-rows-min items-start gap-1 px-5 group-data-[size=sm]/card:px-4",
    "has-[[data-card-action]]:grid-cols-[minmax(0,1fr)_auto]",
    options.class
  ))

/**
 * The card's heading, `<h3>` by default, so people can move from card to
 * card by heading. Set `headingLevel` to fit the page's outline.
 */
export const CardTitle = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The heading's level, 2 to 6. Pick the one under the heading the cards sit beneath. 3 when left out. */
    readonly headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
  } = {}
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4, 5: h.h5, 6: h.h6 }[options.headingLevel ?? 3]
  return heading.class(cn("m-0 text-sm leading-snug font-semibold", options.class))
}

/** A sentence under the title, in the muted colour. */
export const CardDescription = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.p.class(cn("m-0 text-muted-foreground", options.class))

/** A badge or button in the header's top end corner. Put it in `CardHeader`, after the title and description. */
export const CardAction = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", options.class)).attr("data-card-action", "")

/** The card's main content. */
export const CardContent = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn("px-5 group-data-[size=sm]/card:px-4", options.class))

/** The buttons at the bottom, in a row. */
export const CardFooter = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** Draws a hairline above the footer, with padding under it. */
    readonly border?: boolean | undefined
  } = {}
) =>
  h.div.class(cn(
    "flex flex-wrap items-center gap-2 px-5 group-data-[size=sm]/card:px-4",
    options.border === true && "border-t pt-5 group-data-[size=sm]/card:pt-4",
    options.class
  ))

/**
 * A box for an image or video that spans the card's width. Put it first and
 * give the card `class: "pt-0"` so it reaches the top edge. Give the image
 * `alt` text, or `alt=""` when it only decorates.
 */
export const CardMedia = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.div.class(cn(
    "overflow-hidden first:rounded-t-[calc(var(--radius)-1px)] [&>img]:block [&>img]:w-full [&>img]:object-cover [&>video]:block [&>video]:w-full",
    options.class
  ))
