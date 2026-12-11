import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  paginationLabels,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "../../ui/pagination.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "pagination",
  english: paginationLabels,
  view: (h, labels) =>
    Pagination(h, { labels }).children(
      PaginationContent(h).children(
        PaginationItem(h).children(PaginationPrevious(h, { iconOnly: true, labels })),
        PaginationItem(h).children(PaginationButton(h, { page: 1, active: true, labels })),
        PaginationItem(h).children(PaginationEllipsis(h)),
        PaginationItem(h).children(PaginationLink(h, { href: "#9", page: 9, labels })),
        PaginationItem(h).children(PaginationNext(h, { iconOnly: true, labels }))
      )
    )
} satisfies LabelFixture
