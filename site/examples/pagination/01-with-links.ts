import type { Html } from "effect/ui/html"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, paginationRange } from "#ui/pagination"

export const meta = { title: "Pages with their own URL", about: "`PaginationLink` with an `href` per page: each page can be bookmarked, shared and opened in a new tab." }

const page: number = 1
const total: number = 9

export default <Msg>(h: Html.H<Msg>) =>
  Pagination(h, { label: "Search results pages" }).children(
    PaginationContent(h).children(
      PaginationItem(h).children(PaginationLink(h, { href: `#results-${page - 1}`, disabled: page === 1 }).children("Previous")),
      ...paginationRange({ page, total }).map((entry) =>
        PaginationItem(h).children(
          typeof entry === "number"
            ? PaginationLink(h, { href: `#results-${entry}`, active: entry === page }).attr("aria-label", `Page ${entry}`).children(String(entry))
            : PaginationEllipsis(h)
        )
      ),
      PaginationItem(h).children(PaginationLink(h, { href: `#results-${page + 1}`, disabled: page === total }).children("Next"))
    )
  )
