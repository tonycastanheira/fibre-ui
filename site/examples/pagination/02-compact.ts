import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "#ui/pagination"

export const meta = { title: "Compact", about: "Only `iconOnly` Previous and Next around a count, for a narrow panel or a phone." }

const total = 14

const Message = UiSchema.TaggedEnum({ Went: { page: Schema.Number } })

const Demo = Html.component({ name: "ExamplePaginationCompact", model: Schema.Struct({ page: Schema.Number }), message: Message }).make({
  init: () => ({ page: 3 }),
  update: { Went: (_, { page }) => ({ page: Math.min(total, Math.max(1, page)) }) },
  view: (h, model) =>
    Pagination(h, { label: "Messages pages" }).children(
      PaginationContent(h).children(
        PaginationItem(h).children(
          PaginationPrevious(h, { variant: "outline", size: "sm", iconOnly: true })
            .attr("disabled", model.page === 1 ? "" : undefined)
            .on("click", Message.Went({ page: model.page - 1 }))
        ),
        PaginationItem(h).children(
          h.span.class("px-2 text-xs text-muted-foreground tabular-nums").attr("aria-live", "polite").children(`Page ${model.page} of ${total}`)
        ),
        PaginationItem(h).children(
          PaginationNext(h, { variant: "outline", size: "sm", iconOnly: true })
            .attr("disabled", model.page === total ? "" : undefined)
            .on("click", Message.Went({ page: model.page + 1 }))
        )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "pagination-compact" })
