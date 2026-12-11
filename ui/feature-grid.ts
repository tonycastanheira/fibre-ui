import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One feature: a short title, a sentence, and an optional icon (an SVG) and link. */
export interface Feature<Msg> {
  readonly title: string
  readonly description: string
  readonly icon?: View.Input<Msg> | undefined
  readonly href?: string | undefined
  readonly linkLabel?: string | undefined
}

/** Every piece of text the feature grid shows or says to a screen reader. */
export type FeatureGridLabels = {
  /** A card's link text when it has no `linkLabel`, given the feature's title. */
  readonly more: (options: { readonly title: string }) => string
}

/** The English defaults. */
export const featureGridLabels: FeatureGridLabels = {
  more: ({ title }) => `More about ${title}`
}

/**
 * What a product does, as a grid of short cards: a list, each item headed
 * at the `headingLevel` that fits the page (3 by default). A card with
 * `href` ends in a link whose text says where it goes.
 */
export const FeatureGrid = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The features, in order. Each `title` must be unique: it keys the card. */
    readonly items: ReadonlyArray<Feature<Msg>>
    /** Cards in a row from the `lg` breakpoint up; 3 by default. Two from `sm`, one below it. */
    readonly columns?: 2 | 3 | 4 | undefined
    /** The level of each card's heading, to fit under the section's own heading; 3 by default. */
    readonly headingLevel?: 2 | 3 | 4 | undefined
    /** Names the list for a screen reader. Leave it out when a visible heading already introduces it. */
    readonly label?: string | undefined
    /** Replaces the grid's own words, such as for another language. English by default. */
    readonly labels?: Partial<FeatureGridLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  const labels = { ...featureGridLabels, ...options.labels }
  return h.ul.attr("role", "list").class(cn(
    "m-0 grid list-none gap-4 p-0 sm:grid-cols-2",
    { 2: "", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" }[options.columns ?? 3],
    options.class
  )).attrs(options.label === undefined ? {} : { "aria-label": options.label }).children(
    ...options.items.map((item) =>
      h.li.key(item.title).class("grid content-start gap-2 rounded-lg border bg-card p-5 text-[13px]").children(
        item.icon === undefined
          ? ""
          : h.span.class("mb-1 inline-flex size-9 items-center justify-center rounded-md bg-brand-wash text-brand [&_svg]:size-4.5")
            .attr("aria-hidden", "true").children(item.icon),
        heading.class("m-0 text-sm font-semibold").children(item.title),
        h.p.class("m-0 leading-relaxed text-pretty text-muted-foreground").children(item.description),
        item.href === undefined
          ? ""
          : h.a.attr("href", item.href).class("mt-1 font-medium text-brand underline-offset-4 hover:underline").children(
            item.linkLabel ?? labels.more({ title: item.title })
          )
      )
    )
  )
}
