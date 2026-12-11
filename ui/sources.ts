import { Schema } from "effect"
import { type Html, Markdown } from "effect/ui/html"
import { cn } from "#lib/cn"

/**
 * One source an answer draws on. `url` must be relative or `http(s):`,
 * `mailto:` or `tel:`; any other link is shown as text, not followed.
 */
export const Source = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  url: Schema.String,
  /** Where it's from, such as the site's name. Defaults to the URL's host. */
  site: Schema.optionalKey(Schema.String),
  /** A line or two from it, as quoted to the model. */
  snippet: Schema.optionalKey(Schema.String)
})

export type Source = typeof Source.Type

const host = (url: string) => {
  try {
    return new URL(url).host || url
  } catch {
    return url
  }
}

const external = (url: string) => /^https?:/i.test(url.trim())

/** A link that only goes somewhere a reply is allowed to send someone. */
const sourceLink = <Msg>(h: Html.H<Msg>, source: Source) =>
  Markdown.isAllowedUrl(source.url)
    ? h.a.attrs({
      href: source.url,
      ...(external(source.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})
    })
    : h.span

/**
 * A numbered marker in the text, such as ¹, linking to the source it cites.
 * A screen reader hears "Source 1: the source's title". `index` counts from 1.
 */
export const Citation = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The number shown, counting from 1. Match the source's place in `Sources`. */
    readonly index: number
    /** The source it cites. */
    readonly source: Source
  }
) => {
  const name = `Source ${options.index}: ${options.source.title}`
  const marker = sourceLink(h, options.source)
    .class(
      "inline-grid min-w-[1.5em] place-items-center rounded-full bg-muted px-1 py-0.5 font-medium text-muted-foreground " +
        "no-underline hover:bg-brand-wash hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    )
    .attr("title", options.source.title)
  return h.sup.class("mx-0.5 align-super text-[0.7em] leading-none").children(
    Markdown.isAllowedUrl(options.source.url)
      ? marker.attr("aria-label", name).children(String(options.index))
      // Not a link, so a plain `span`, where an `aria-label` is ignored: the
      // name is real text for a screen reader, and the number is for the eye.
      : marker.children(
        h.span.attr("aria-hidden", "true").children(String(options.index)),
        h.span.class("sr-only").children(name)
      )
  )
}

/**
 * The sources an answer used, folded under "Used 3 sources". Each is a
 * numbered card with its title, where it's from and a snippet. The numbers
 * match the citations in the text. External links open in a new tab. A
 * screen reader hears each card as its number, title and site; the snippet
 * is for the eye.
 */
export const Sources = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The sources, in the order their citations number them. */
    readonly sources: ReadonlyArray<Source>
    /** Starts open. */
    readonly open?: boolean | undefined
    /** The summary, given how many sources there are. */
    readonly label?: ((count: number) => string) | undefined
    /** Added to an external link's name. "opens in a new tab" by default. */
    readonly newTabLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const count = options.sources.length
  const label = options.label ?? ((n: number) => (n === 1 ? "Used 1 source" : `Used ${n} sources`))
  return h.details
    .class(cn("group/sources text-[13px]", options.class))
    .attrs({ "data-sources": String(count), ...(options.open === true ? { open: "" } : {}) })
    .children(
      h.summary
        .class(
          "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md px-1.5 py-1 text-muted-foreground " +
            "hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden"
        )
        .children(
          h.svg.class("size-3.5 transition-transform motion-reduce:transition-none group-open/sources:rotate-90").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
            h.path.attrs({ d: "M6 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
          ),
          label(count)
        ),
      h.ol.attr("role", "list").class("m-0 mt-2 grid list-none gap-2 p-0 sm:grid-cols-2").children(
        ...options.sources.map((source, index) =>
          h.li.class("min-w-0").children(
            sourceLink(h, source)
              .class(
                "grid h-full gap-1 rounded-md border bg-card p-3 text-foreground no-underline hover:bg-accent/60 " +
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              )
              .attrs(
                Markdown.isAllowedUrl(source.url)
                  ? {
                    "aria-label": `${index + 1}. ${source.title}, ${source.site ?? host(source.url)}` +
                      (external(source.url) ? ` (${options.newTabLabel ?? "opens in a new tab"})` : "")
                  }
                  : {}
              )
              .children(
                h.span.class("flex min-w-0 items-center gap-2 text-xs text-muted-foreground").children(
                  h.span
                    .class("grid size-5 shrink-0 place-items-center rounded-full bg-muted font-medium")
                    .attr("aria-hidden", "true")
                    .children(String(index + 1)),
                  h.span.class("truncate").children(source.site ?? host(source.url))
                ),
                h.span.class("line-clamp-2 font-medium").children(source.title),
                source.snippet === undefined ? "" : h.span.class("line-clamp-2 text-muted-foreground").children(source.snippet)
              )
          )
        )
      )
    )
}
