import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Pagination, PaginationButton, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "#ui/pagination"

export const meta = { title: "Under a table", about: "A results count at the start and small `outline` pages at the end, `justify-end` in place of the centred default." }

const perPage = 10
const count = 47
const pages = Math.ceil(count / perPage)

const Message = UiSchema.TaggedEnum({ Went: { page: Schema.Number } })

const Demo = Html.component({ name: "ExamplePaginationTableFooter", model: Schema.Struct({ page: Schema.Number }), message: Message }).make({
  init: () => ({ page: 2 }),
  update: { Went: (_, { page }) => ({ page: Math.min(pages, Math.max(1, page)) }) },
  view: (h, model) =>
    h.div.class("flex w-full flex-wrap items-center justify-between gap-3 border-t pt-3 text-[13px]").children(
      h.p.class("m-0 text-muted-foreground tabular-nums").children(
        `Showing ${(model.page - 1) * perPage + 1}–${Math.min(count, model.page * perPage)} of ${count} invoices`
      ),
      Pagination(h, { label: "Invoice pages", class: "w-auto" }).children(
        PaginationContent(h).children(
          PaginationItem(h).children(
            PaginationPrevious(h, { variant: "outline", size: "sm", iconOnly: true })
              .attr("disabled", model.page === 1 ? "" : undefined)
              .on("click", Message.Went({ page: model.page - 1 }))
          ),
          ...Array.from({ length: pages }, (_, index) => index + 1).map((page) =>
            PaginationItem(h).children(
              PaginationButton(h, { variant: "outline", size: "sm", active: page === model.page })
                .attr("aria-label", `Page ${page}`)
                .on("click", Message.Went({ page }))
                .children(String(page))
            )
          ),
          PaginationItem(h).children(
            PaginationNext(h, { variant: "outline", size: "sm", iconOnly: true })
              .attr("disabled", model.page === pages ? "" : undefined)
              .on("click", Message.Went({ page: model.page + 1 }))
          )
        )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "pagination-table-footer" })
