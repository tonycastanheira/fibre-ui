import type { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import type { View } from "effect/ui"
import { cn } from "#lib/cn"

/** One card: its `value`, a title, and optional detail, such as a price, under it. */
export interface Choice<Msg> {
  readonly value: string
  readonly title: string
  readonly description?: string | undefined
  readonly meta?: View.Input<Msg> | undefined
  readonly disabled?: boolean | undefined
}

/**
 * Radio buttons drawn as cards, for a choice that needs a sentence each, such
 * as a plan or a shipping speed. The whole card is the radio: the arrow keys
 * move between cards and pick. The title is its name and the rest its
 * description, so a screen reader says "Team, radio button, €8 a month".
 */
export const ChoiceCards = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Needed when a view shows more than one, so each keeps its own focus. */
    readonly key?: string | undefined
    /** Names the group for a screen reader, such as "Delivery". Not shown. */
    readonly label: string
    /** The picked card's `value`, or `null` while nothing is picked. */
    readonly value: string | null
    /** The cards, in order. */
    readonly items: ReadonlyArray<Choice<Msg>>
    /** The message to send when a card is picked, by click or arrow key. */
    readonly onPick: (value: string) => Msg
    /** Makes the cards' ids unique on the page; the label's words by default. */
    readonly id?: string | undefined
    /** How many cards in a row from the `sm` breakpoint up; 2 by default. Narrower screens always show one. */
    readonly columns?: 1 | 2 | 3 | undefined
    /** A form field name: set it to submit the picked value with a form. */
    readonly name?: string | undefined
    readonly class?: string | undefined
  }
) => {
  // An id is one token in `aria-labelledby`, so no spaces: the cards are told apart by place, not by value.
  const base = (options.id ?? options.key ?? options.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/\s+/g, "-")
  const idOf = (index: number, part: string) => `${base}-${index}-${part}`
  return RadioGroup(h, {
    ...(options.key === undefined ? {} : { key: options.key }),
    props: {
      value: options.value,
      items: options.items.map((item) => ({ value: item.value, ...(item.disabled === true ? { disabled: true } : {}) })),
      ...(options.name === undefined ? {} : { name: options.name })
    },
    onEmit: { Picked: ({ value }) => options.onPick(value) },
    view: (group) =>
      group.root(
        h.div.class(cn(
          "grid gap-3",
          { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" }[options.columns ?? 2],
          options.class
        )).attr("aria-label", options.label)
      ).children(
        ...options.items.map((item, index) =>
          group.radio({
            element: h.button.key(item.value).class(
              "group/choice relative grid gap-1 rounded-lg border bg-card p-4 pe-10 text-start text-[13px] transition-colors motion-reduce:transition-none " +
                "hover:border-muted-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
                "data-[checked]:border-brand data-[checked]:bg-brand-wash data-[checked]:ring-1 data-[checked]:ring-brand " +
                "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
            ),
            value: item.value
          }).attrs({
            "aria-labelledby": idOf(index, "title"),
            ...(item.description === undefined && item.meta === undefined ? {} : { "aria-describedby": idOf(index, "description") })
          }).children(
            h.span.class(
              "absolute top-4 end-4 grid size-4 place-items-center rounded-full border border-input bg-background " +
                "group-data-[checked]/choice:border-brand"
            ).attr("aria-hidden", "true").children(
              h.span.class("size-2 scale-0 rounded-full bg-brand transition-[scale] motion-reduce:transition-none group-data-[checked]/choice:scale-100")
            ),
            h.span.attr("id", idOf(index, "title")).class("font-medium").children(item.title),
            item.description === undefined && item.meta === undefined ? "" : h.span.attr("id", idOf(index, "description")).class("grid gap-1").children(
              item.description === undefined ? "" : h.span.class("text-muted-foreground").children(item.description),
              item.meta === undefined ? "" : h.span.class("mt-1 font-medium").children(item.meta)
            )
          )
        )
      )
  })
}
