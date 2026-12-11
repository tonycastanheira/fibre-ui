import type { Html } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One row: a feature, and per plan either yes/no or a short value such as "10 GB". */
export interface ComparisonRow {
  readonly feature: string
  readonly values: ReadonlyArray<boolean | string>
}

/**
 * Plans compared feature by feature: a real table with the plans as column
 * headers and the features as row headers, grouped under section rows. A
 * tick or a dash is shown, and "Included" or "Not included" is what a
 * screen reader hears. One plan can be `highlight`ed. Scrolls sideways on a
 * phone, with the feature column fixed.
 */
export const ComparisonTable = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly caption: string
    readonly plans: ReadonlyArray<string>
    readonly sections: ReadonlyArray<{ readonly title: string; readonly rows: ReadonlyArray<ComparisonRow> }>
    readonly highlight?: number | undefined
    readonly labels?: { readonly yes?: string; readonly no?: string } | undefined
    readonly class?: string | undefined
  }
) => {
  const yes = options.labels?.yes ?? "Included"
  const no = options.labels?.no ?? "Not included"
  const tint = (index: number) => (index === options.highlight ? "bg-brand-wash/60" : "")
  const cell = (value: boolean | string) =>
    typeof value === "string"
      ? value
      : value
      ? [
        h.svg.class("mx-auto size-4 text-brand").attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" })
          .children(h.path.attrs({ d: "M3 8.5l3 3 7-7", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" })),
        h.span.class("sr-only").children(yes)
      ]
      : [h.span.class("text-muted-foreground").attr("aria-hidden", "true").children("—"), h.span.class("sr-only").children(no)]
  return h.div.class(cn("overflow-x-auto rounded-xl border bg-card", options.class)).children(
    h.table.class("w-full min-w-xl border-collapse text-[13px]").children(
      h.caption.class("sr-only").children(options.caption),
      h.thead.children(
        h.tr.class("border-b").children(
          h.td.class("sticky left-0 bg-card"),
          ...options.plans.map((plan, index) =>
            h.th.attr("scope", "col").class(cn("px-4 py-3 text-center font-semibold", tint(index))).children(plan)
          )
        )
      ),
      ...options.sections.map((section) =>
        h.tbody.children(
          h.tr.children(
            h.th.attrs({ scope: "colgroup", colspan: String(options.plans.length + 1) }).class("bg-muted/50 px-4 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase")
              .children(section.title)
          ),
          ...section.rows.map((row) =>
            h.tr.class("border-t").children(
              h.th.attr("scope", "row").class("sticky left-0 bg-card px-4 py-2.5 text-left font-normal").children(row.feature),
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
