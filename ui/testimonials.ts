import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One quote: what they said, who said it, their role and company, and an optional photo. */
export interface Testimonial {
  readonly quote: string
  readonly name: string
  readonly role?: string | undefined
  readonly image?: string | undefined
}

/**
 * Customers' words as cards: each a `figure` with a `blockquote` and a
 * `figcaption` naming who said it, the structure a screen reader expects
 * for a quote. Masonry-like columns from `md` up.
 */
export const Testimonials = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "What customers say". Not shown. */
    readonly label: string
    /** The quotes, in order. Each person's `name` must be unique: it keys the card. */
    readonly items: ReadonlyArray<Testimonial>
    readonly class?: string | undefined
  }
) => {
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.ul.attr("role", "list").class(cn("m-0 list-none columns-1 gap-4 p-0 md:columns-2 lg:columns-3", options.class)).attr("aria-label", options.label).children(
    ...options.items.map((item) =>
      h.li.key(item.name).class("mb-4 break-inside-avoid").children(
        h.figure.class("m-0 grid gap-4 rounded-lg border bg-card p-5 text-[13px]").children(
          h.blockquote.class("m-0 text-sm leading-relaxed text-pretty").children(
            h.p.class("m-0").children(`“${item.quote}”`)
          ),
          h.figcaption.class("flex items-center gap-3").children(
            item.image === undefined
              ? h.span.class("grid size-9 place-items-center rounded-full bg-brand-wash text-xs font-semibold text-brand").attr("aria-hidden", "true")
                .children(initials(item.name))
              : h.img.class("size-9 rounded-full object-cover").attrs({ src: item.image, alt: "" }),
            h.span.class("grid").children(
              h.span.class("font-medium").children(item.name),
              item.role === undefined ? "" : h.span.class("text-muted-foreground").children(item.role)
            )
          )
        )
      )
    )
  )
}
