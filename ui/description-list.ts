import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One term and what it says about it: plain text, or anything, such as a badge or a link. */
export interface Description<Msg> {
  readonly term: string
  readonly details: View.Input<Msg>
}

/**
 * Facts about one thing, such as an order or a profile, as a `<dl>`: each
 * term with its details beside it on a wide screen and under it on a narrow
 * one (`layout: "columns"`), or always under it (`"stacked"`).
 */
export const DescriptionList = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The terms and their details, in order. */
    readonly items: ReadonlyArray<Description<Msg>>
    /** `columns` by default: details beside the term from 640px wide, under it below. `stacked` always puts them under it. */
    readonly layout?: "columns" | "stacked" | undefined
    readonly class?: string | undefined
  }
) =>
  h.dl.class(cn("m-0 grid text-[13px]", options.class)).children(
    ...options.items.map((item, index) =>
      h.div.key(`${index}-${item.term}`).class(cn(
        "grid gap-1 border-b py-3 first:pt-0 last:border-b-0 last:pb-0",
        options.layout === "stacked" ? "" : "sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4"
      )).children(
        h.dt.class("font-medium text-muted-foreground").children(item.term),
        h.dd.class("m-0 min-w-0 text-foreground").children(item.details)
      )
    )
  )
