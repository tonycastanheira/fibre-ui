import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One thing that happened: who did it, what they did, when, and anything to show with it, such as a comment. */
export interface Activity<Msg> {
  readonly id: string
  readonly actor: string
  readonly action: View.Input<Msg>
  readonly time: string
  /** The time as a machine reads it, for the `<time>` element. */
  readonly datetime?: string | undefined
  readonly image?: string | undefined
  readonly content?: View.Input<Msg> | undefined
}

/**
 * What people have done, newest first: "Ada commented on Invoice #10294".
 * A list of articles, each with its time in a `<time>` element, and an
 * optional block under it, such as the comment itself.
 */
export const ActivityFeed = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the list for a screen reader, such as "Recent activity". Not shown. */
    readonly label: string
    /** The activities, newest first. Each `id` must be unique in the list. */
    readonly items: ReadonlyArray<Activity<Msg>>
    readonly class?: string | undefined
  }
) => {
  const initials = (name: string) => name.split(/\s+/).map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase()
  return h.ul.attr("role", "list").class(cn("m-0 grid list-none gap-0 p-0 text-[13px]", options.class)).attr("aria-label", options.label).children(
    ...options.items.map((item, index) =>
      h.li.key(item.id).class("relative grid grid-cols-[2rem_1fr] gap-3 pb-5 last:pb-0").children(
        index === options.items.length - 1
          ? ""
          : h.span.class("absolute top-9 bottom-1 start-4 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2").attr("aria-hidden", "true"),
        item.image === undefined
          ? h.span.class("grid size-8 place-items-center rounded-full bg-muted text-[11px] font-medium").attr("aria-hidden", "true")
            .children(initials(item.actor))
          : h.img.class("size-8 rounded-full object-cover").attrs({ src: item.image, alt: "" }),
        h.article.class("grid min-w-0 gap-1.5 pt-1.5").children(
          h.p.class("m-0").children(
            h.strong.class("font-medium").children(item.actor),
            " ",
            item.action,
            " ",
            h.span.class("text-muted-foreground").attr("aria-hidden", "true").children("· "),
            h.time.class("text-muted-foreground").attrs(item.datetime === undefined ? {} : { datetime: item.datetime }).children(item.time)
          ),
          item.content === undefined ? "" : h.div.class("rounded-md border bg-card p-3").children(item.content)
        )
      )
    )
  )
}
