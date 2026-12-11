import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One question and its answer. */
export interface Question<Msg> {
  readonly id: string
  readonly question: string
  readonly answer: View.Input<Msg>
}

/**
 * Questions that open to their answers, built on native `<details>`: no
 * state to keep, Enter or Space opens one, the browser's find-in-page opens
 * a closed answer that matches, and a screen reader says whether each is
 * open. With `exclusive`, opening one closes the others (the `name`
 * attribute). Each question is a heading at `headingLevel` (3 by default),
 * so the list can be skimmed by heading. For an accordion the app controls,
 * use effectcn's `accordion`.
 */
export const Faq = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly items: ReadonlyArray<Question<Msg>>
    readonly exclusive?: boolean | undefined
    /** Which question starts open. */
    readonly open?: string | undefined
    readonly name?: string | undefined
    readonly headingLevel?: 2 | 3 | 4 | undefined
    readonly class?: string | undefined
  }
) => {
  const heading = { 2: h.h2, 3: h.h3, 4: h.h4 }[options.headingLevel ?? 3]
  return h.div.class(cn("divide-y rounded-xl border bg-card", options.class)).children(
    ...options.items.map((item) =>
      h.details
        .key(item.id)
        .attrs({
          id: item.id,
          ...(options.exclusive === true ? { name: options.name ?? "faq" } : {}),
          ...(options.open === item.id ? { open: "" } : {})
        })
        .children(
          h.summary.class(
            "flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 hover:bg-accent/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
          ).children(
            heading.class("m-0 text-sm font-medium").children(item.question),
            h.svg.class("size-4 shrink-0 text-muted-foreground transition-transform [details[open]>summary>&]:rotate-45").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
              .children(h.path.attrs({ d: "M8 3v10M3 8h10", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" }))
          ),
          h.div.class("px-5 pb-5 text-[13px] leading-relaxed text-muted-foreground").children(item.answer)
        )
    )
  )
}
