import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** A heading to link to: the `id` of the element on the page, its text, and its level (2 or 3). */
export interface Heading {
  readonly id: string
  readonly label: string
  readonly level?: 2 | 3 | undefined
}

/**
 * "On this page": links to a page's headings, the deeper ones indented, and
 * the one being read marked with `aria-current="location"` when the app
 * passes `active`, for example from an `IntersectionObserver` subscription.
 */
export const TableOfContents = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The headings to link to, in page order. */
    readonly items: ReadonlyArray<Heading>
    /** The `id` of the heading being read, marked as the current one. */
    readonly active?: string | undefined
    /** The title shown above the links, which also names the navigation. "On this page" by default. */
    readonly label?: string | undefined
    readonly class?: string | undefined
  }
) =>
  h.nav.class(cn("text-[13px]", options.class)).attr("aria-label", options.label ?? "On this page").children(
    h.p.class("m-0 mb-2 font-medium").attr("aria-hidden", "true").children(options.label ?? "On this page"),
    h.ul.attr("role", "list").class("m-0 grid list-none gap-0.5 border-l p-0").children(
      ...options.items.map((item) =>
        h.li.key(item.id).children(
          h.a
            .attrs({ href: `#${item.id}`, ...(options.active === item.id ? { "aria-current": "location" } : {}) })
            .class(cn(
              "-ml-px block border-l py-1 text-muted-foreground no-underline transition-colors motion-reduce:transition-none hover:text-foreground",
              "aria-[current=location]:border-brand aria-[current=location]:font-medium aria-[current=location]:text-foreground",
              item.level === 3 ? "pl-6" : "pl-3",
              "border-transparent"
            ))
            .children(item.label)
        )
      )
    )
  )
