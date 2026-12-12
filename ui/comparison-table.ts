import type { Html } from "effect/ui/html"
import { Check } from "lucide"
import { cn } from "#lib/cn"
import { Icon } from "#ui/icon"

/** One row: a feature, and per plan either yes/no or a short value such as "10 GB". */
export interface ComparisonRow {
  readonly feature: string
  readonly values: ReadonlyArray<boolean | string>
}

/** Every piece of text the table says to a screen reader. Pass any of them as `labels` to translate it. */
export type ComparisonTableLabels = {
  /** Said for a tick. */
  readonly yes: string
  /** Said for a dash. */
  readonly no: string
  /** The `highlight`ed plan's column header, as a screen reader says it, given the plan's name: "Team, Recommended". */
  readonly recommended: (options: { readonly plan: string }) => string
}

/** The English defaults. */
export const comparisonTableLabels: ComparisonTableLabels = {
  yes: "Included",
  no: "Not included",
  recommended: ({ plan }) => `${plan}, Recommended`
}

/**
 * Plans compared feature by feature: a real table with the plans as column
 * headers and the features as row headers, grouped under section rows. A
 * tick or a dash is shown, and "Included" or "Not included" is what a
 * screen reader hears. One plan can be `highlight`ed: its column is tinted
 * and its header says "Recommended" to a screen reader. Scrolls sideways on
 * a phone, with the feature column fixed, in a box keyboard users can focus
 * and scroll with the arrow keys.
 */
export const ComparisonTable = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Names the table for a screen reader, such as "What each plan includes". Not shown. */
    readonly caption: string
    /** The plans' names, one column each, in order. */
    readonly plans: ReadonlyArray<string>
    /** Groups of rows, each under a heading row with its `title`. A row's `values` follow the order of `plans`. */
    readonly sections: ReadonlyArray<{ readonly title: string; readonly rows: ReadonlyArray<ComparisonRow> }>
    /** The index in `plans` of the column to tint, such as the one most people pick. Its header also says `highlightLabel` to a screen reader. */
    readonly highlight?: number | undefined
    /** What a screen reader hears after the `highlight`ed plan's name and a comma. "Recommended" by default. Not shown. Wins over `labels.recommended`, which words the whole name. */
    readonly highlightLabel?: string | undefined
    /** Your own wording for what a screen reader hears, such as a translation: for a tick, a dash and the recommended plan. See `ComparisonTableLabels`. */
    readonly labels?: Partial<ComparisonTableLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...comparisonTableLabels, ...options.labels }
  const { no, yes } = labels
  const highlightLabel = options.highlightLabel
  const recommended = highlightLabel === undefined ? labels.recommended : ({ plan }: { readonly plan: string }) => `${plan}, ${highlightLabel}`
  const tint = (index: number) => (index === options.highlight ? "bg-brand-wash/60" : "")
  const cell = (value: boolean | string) =>
    typeof value === "string"
      ? value
      : value
      ? [
        Icon(h, { icon: Check, class: "mx-auto size-4 text-brand" }),
        h.span.class("sr-only").children(yes)
      ]
      : [h.span.class("text-muted-foreground").attr("aria-hidden", "true").children("—"), h.span.class("sr-only").children(no)]
  // A named, focusable region, so keyboard users can scroll it sideways with the arrow keys.
  return h.div.class(cn("overflow-x-auto rounded-xl border bg-card", options.class)).attrs({
    role: "region",
    "aria-label": options.caption,
    tabindex: "0"
  }).children(
    // At least 8rem for the features and 6rem a plan: two plans fit a phone, five scroll.
    h.table.class("w-full border-collapse text-[13px]").style({ minWidth: `${8 + options.plans.length * 6}rem` }).children(
      h.caption.class("sr-only").children(options.caption),
      h.thead.children(
        h.tr.class("border-b").children(
          h.td.class("sticky start-0 bg-card"),
          ...options.plans.map((plan, index) =>
            h.th.attr("scope", "col").class(cn("px-4 py-3 text-center font-semibold", tint(index))).children(
              // The highlighted plan's name is said whole from the label, so a translation can order its words.
              index === options.highlight
                ? [h.span.attr("aria-hidden", "true").children(plan), h.span.class("sr-only").children(recommended({ plan }))]
                : plan
            )
          )
        )
      ),
      ...options.sections.map((section) =>
        h.tbody.children(
          h.tr.children(
            h.th.attrs({ scope: "colgroup", colspan: String(options.plans.length + 1) }).class("bg-muted/50 px-4 py-2 text-start text-xs font-semibold tracking-wide text-muted-foreground uppercase")
              // The title sticks to the start, so it stays in view while the table scrolls sideways.
              .children(h.span.class("sticky start-4 inline-block").children(section.title))
          ),
          ...section.rows.map((row) =>
            h.tr.class("border-t").children(
              h.th.attr("scope", "row").class("sticky start-0 bg-card px-4 py-2.5 text-start font-normal").children(row.feature),
              ...options.plans.map((_, index) =>
                h.td.class(cn("px-4 py-2.5 text-center tabular-nums", tint(index))).children(cell(row.values[index] ?? false))
              )
            )
          )
        )
      )
    )
  )
}
