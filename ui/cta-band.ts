import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * A closing call to action across the page: a heading, a sentence and one or
 * two actions, on the brand colour or a quiet card. A `section` named by its
 * heading, so it shows up in a screen reader's list of landmarks.
 */
export const CtaBand = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the heading's id is `${id}-title`, and the section is named by it. */
    readonly id: string
    /** The heading. */
    readonly title: string
    /** A sentence under the heading. */
    readonly description?: View.Input<Msg> | undefined
    /** One or two links or buttons, side by side. */
    readonly actions: View.Input<Msg>
    /** `brand` (the default) fills it with the brand colour; `quiet` is a bordered card. */
    readonly tone?: "brand" | "quiet" | undefined
    /** The heading's level, to fit the page's outline; 2 by default. */
    readonly headingLevel?: 2 | 3 | undefined
    readonly class?: string | undefined
  }
) => {
  const brand = (options.tone ?? "brand") === "brand"
  const heading = options.headingLevel === 3 ? h.h3 : h.h2
  return h.section
    .class(cn(
      "grid gap-6 rounded-2xl px-6 py-12 text-center sm:px-12",
      brand ? "bg-brand text-brand-foreground" : "border bg-card",
      options.class
    ))
    .attr("aria-labelledby", `${options.id}-title`)
    .children(
      heading.class("m-0 text-2xl font-semibold tracking-tight text-balance sm:text-3xl").attr("id", `${options.id}-title`).children(options.title),
      options.description === undefined
        ? ""
        : h.p.class(cn("m-0 mx-auto max-w-xl text-pretty", brand ? "text-brand-foreground" : "text-muted-foreground")).children(options.description),
      h.div.class("flex flex-wrap justify-center gap-3").children(options.actions)
    )
}
