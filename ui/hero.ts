import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * The top of a landing page: an optional eyebrow (a short label or a link to
 * news), the page's `h1`, a sentence under it, actions, and an optional
 * picture beside or under the words. Centred by default; `align: "start"`
 * puts the words at the start of the line (the left, or the right in a
 * right-to-left page) with the picture beside them from `lg` up.
 */
export const Hero = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The heading's content: what the product does, in a few words. */
    readonly title: View.Input<Msg>
    /** A sentence or two under the heading. */
    readonly description?: View.Input<Msg> | undefined
    /** A short label above the heading, in a rounded pill, such as "New" and a link to the news. */
    readonly eyebrow?: View.Input<Msg> | undefined
    /** Links or buttons under the description, such as "Get started". They wrap onto more lines when they don't fit. */
    readonly actions?: View.Input<Msg> | undefined
    /** A picture or demo: under the words, or beside them from `lg` up with `align: "start"`. Give an image its `alt`. */
    readonly media?: View.Input<Msg> | undefined
    /** `center` (the default) centres the words; `start` puts them at the start of the line, mirrored right to left. */
    readonly align?: "center" | "start" | undefined
    /** `h1` by default; `h2` for a hero that isn't the page's first heading. */
    readonly level?: 1 | 2 | undefined
    readonly class?: string | undefined
  }
) => {
  const start = options.align === "start"
  const heading = options.level === 2 ? h.h2 : h.h1
  const words = h.div.class(cn("grid gap-5", start ? "justify-items-start text-start" : "mx-auto max-w-3xl justify-items-center text-center")).children(
    options.eyebrow === undefined ? "" : h.div.class("inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium").children(options.eyebrow),
    heading.class("m-0 text-4xl font-semibold tracking-tight text-balance sm:text-5xl").children(options.title),
    options.description === undefined
      ? ""
      : h.p.class("m-0 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg").children(options.description),
    options.actions === undefined ? "" : h.div.class(cn("flex flex-wrap gap-3", start ? "" : "justify-center")).children(options.actions)
  )
  return h.section.class(cn(
    "grid gap-10 px-4 py-16 sm:py-24",
    start && options.media !== undefined ? "items-center lg:grid-cols-2" : "",
    options.class
  )).children(
    words,
    options.media === undefined ? "" : h.div.class(cn("min-w-0", start ? "" : "mx-auto w-full max-w-4xl")).children(options.media)
  )
}
