import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { NavigationLinks } from "effect/ui/kit"
import { cn } from "#lib/cn"

/** What the kit's `NavigationLinks` hands to `view`. */
export type NavigationLinksParts = Component.Headless.Parts<typeof NavigationLinks>

/** `default` sets the links on the page; `segmented` puts them on a muted track, the active one raised. */
export type NavigationLinksVariant = "default" | "segmented"

/**
 * The `nav` landmark, named by `label`. Pass the same `orientation` as the
 * kit's props: this one lays the links out, the kit's sets the arrow keys.
 */
export const NavigationLinksRoot = <Msg>(
  h: Html.H<Msg>,
  navigationLinks: NavigationLinksParts,
  options: {
    readonly class?: string | undefined
    /** The landmark's accessible name, such as "Workspace". Make it differ from the page's other navigations. */
    readonly label: string
    /** `horizontal` puts the links in a row, `vertical` in a column. `horizontal` by default. */
    readonly orientation?: "horizontal" | "vertical" | undefined
    /** `default` or `segmented`. `default` by default. */
    readonly variant?: NavigationLinksVariant | undefined
  }
) =>
  navigationLinks.root(
    h.nav.class(cn("group/navigation-links max-w-full", options.class)).attrs({
      "aria-label": options.label,
      "data-orientation": options.orientation ?? "horizontal",
      "data-variant": options.variant ?? "default"
    })
  )

/**
 * The list of links. A horizontal list wraps onto another line when it is
 * wider than its container, so it never runs past it.
 */
export const NavigationLinksList = <Msg>(
  h: Html.H<Msg>,
  navigationLinks: NavigationLinksParts,
  options: { readonly class?: string | undefined } = {}
) =>
  navigationLinks.list(
    h.ul
      // A list without bullets keeps its list role in Safari only with an explicit one.
      .attr("role", "list")
      .class(cn(
        "m-0 flex list-none flex-wrap items-center gap-1 p-0 " +
          "group-data-[orientation=vertical]/navigation-links:flex-col group-data-[orientation=vertical]/navigation-links:items-stretch " +
          "group-data-[variant=segmented]/navigation-links:w-fit group-data-[variant=segmented]/navigation-links:max-w-full " +
          "group-data-[variant=segmented]/navigation-links:gap-0.5 group-data-[variant=segmented]/navigation-links:rounded-md " +
          "group-data-[variant=segmented]/navigation-links:border group-data-[variant=segmented]/navigation-links:bg-muted " +
          "group-data-[variant=segmented]/navigation-links:p-0.5",
        options.class
      ))
  )

/** One entry of the list, holding a link. */
export const NavigationLinksItem = <Msg>(
  h: Html.H<Msg>,
  navigationLinks: NavigationLinksParts,
  options: {
    readonly class?: string | undefined
    /** A key for the item, unique in the list, such as the link's path. */
    readonly key: string
  }
) => navigationLinks.item(h.li.key(options.key).class(cn("flex", options.class)))

/**
 * A link. The link to the page being shown is `active`: it gets
 * `aria-current="page"`, bolder text and the brand wash, or is raised on the
 * track with `segmented`. A `disabled` link loses its `href`, so it can't be
 * followed, focused or reached with the arrow keys, and is marked
 * `aria-disabled="true"`.
 */
export const NavigationLinksLink = <Msg>(
  h: Html.H<Msg>,
  navigationLinks: NavigationLinksParts,
  options: {
    readonly class?: string | undefined
    /** Where the link goes. */
    readonly href: string
    /** Marks the link to the page being shown. */
    readonly active?: boolean | undefined
    /** Turns the link off: it keeps its place and text but goes nowhere. */
    readonly disabled?: boolean | undefined
  }
) =>
  navigationLinks.link({
    element: (options.disabled === true
      ? h.a.attrs({ role: "link", "aria-disabled": "true" })
      : h.a.attr("href", options.href)).class(cn(
        "flex h-8.5 w-full items-center gap-2 rounded-md px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground " +
          "no-underline transition-colors duration-(--duration-fast) motion-reduce:transition-none hover:bg-accent hover:text-foreground " +
          "data-[active]:bg-brand-wash data-[active]:font-semibold data-[active]:text-foreground " +
          "aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground " +
          // Written out in full, so Tailwind finds them.
          "group-data-[variant=segmented]/navigation-links:h-7 group-data-[variant=segmented]/navigation-links:rounded-sm " +
          "group-data-[variant=segmented]/navigation-links:px-2.5 group-data-[variant=segmented]/navigation-links:hover:bg-background/60 " +
          "group-data-[variant=segmented]/navigation-links:data-[active]:bg-background " +
          "group-data-[variant=segmented]/navigation-links:data-[active]:shadow-sm",
        options.class
      )),
    active: options.active
  })

/**
 * A heading between groups of links in a vertical list, in small capitals.
 * It is read as plain text, not as an item of the list.
 */
export const NavigationLinksTitle = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** A key for the entry, unique in the list. */
    readonly key: string
  }
) =>
  h.li
    .key(options.key)
    .attr("role", "presentation")
    .class(cn("px-3 pt-3 pb-1 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase first:pt-1", options.class))

/**
 * A count at the end of a link, such as unread items. It is read as part of
 * the link's name, so add hidden words when the number alone is unclear.
 */
export const NavigationLinksBadge = <Msg>(h: Html.H<Msg>, options: { readonly class?: string | undefined } = {}) =>
  h.span.class(cn(
    "ms-auto rounded-full bg-muted px-1.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums",
    options.class
  ))
