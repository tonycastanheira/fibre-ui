import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** The `nav` landmark around the trail, named "Breadcrumb" unless `label` says otherwise. */
export const Breadcrumb = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The landmark's accessible name. "Breadcrumb" by default. */
    readonly label?: string | undefined
  } = {}
) => h.nav.class(cn(options.class)).attr("aria-label", options.label ?? "Breadcrumb")

/** The ordered list of levels. It wraps onto more lines on a narrow screen. */
export const BreadcrumbList = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.ol
    // A list without bullets keeps its list role in Safari only with an explicit one.
    .attr("role", "list")
    .class(cn("m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-0.5 p-0 text-[13px] break-words text-muted-foreground", options.class))

/** One level of the trail, holding a `BreadcrumbLink` or the `BreadcrumbPage`. */
export const BreadcrumbItem = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.li.class(cn("inline-flex min-w-0 items-center gap-1.5", options.class))

/**
 * A link to a level above the current page. Muted until hovered, when it
 * takes the full text colour and an underline. It is at least 24px tall to
 * hit.
 */
export const BreadcrumbLink = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** The URL of the level. */
    readonly href: string
  }
) =>
  h.a.attr("href", options.href).class(cn(
    "inline-flex min-h-6 items-center rounded-xs text-muted-foreground no-underline underline-offset-4 " +
      "transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:text-foreground hover:underline",
    options.class
  ))

/** The current page, the last level. It isn't a link, has `aria-current="page"`, and is bolder and in the full text colour. */
export const BreadcrumbPage = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.attr("aria-current", "page").class(cn("font-medium text-foreground", options.class))

/**
 * The mark between two levels, a list item of its own that screen readers
 * skip. Left empty it draws a chevron, which points the other way in a
 * right-to-left layout; give it children for another mark, such as "/".
 */
export const BreadcrumbSeparator = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.li
    .attrs({ role: "presentation", "aria-hidden": "true" })
    .class(cn(
      "inline-flex items-center text-muted-foreground/70 " +
        // An empty separator draws its chevron from two borders of a turned square.
        "empty:after:block empty:after:size-1.5 empty:after:rotate-45 empty:after:border-t-[1.5px] empty:after:border-e-[1.5px] " +
        "empty:after:border-current empty:after:content-[''] rtl:empty:after:-rotate-45",
      options.class
    ))

/**
 * "…", standing for levels left out of a long trail. It is hidden from
 * screen readers: put it in a menu trigger named, say, "Show hidden levels",
 * so those levels can still be reached.
 */
export const BreadcrumbEllipsis = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span
    .attr("aria-hidden", "true")
    .class(cn("inline-flex size-6 items-center justify-center tracking-widest", options.class))
    .children("…")
