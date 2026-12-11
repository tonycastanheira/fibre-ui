import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Moving between pages of search results or records, where people want to know how many pages there are.",
    "A list that is split into pages on the server, where each page has its own URL.",
    "Jumping to a page by number, or to the first or last."
  ],
  whenNotToUse: [
    { text: "A long list people read from top to bottom without stopping.", instead: "virtual-list" },
    { text: "Steps of a task the user completes in order.", instead: "stepper" },
    { text: "Moving between sections of one page.", instead: "tabs" },
    { text: "A carousel of slides.", instead: "carousel" }
  ],
  usage: `
import {
  Pagination,
  PaginationButton,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
  paginationRange
} from "#ui/pagination"

// In the model: \`page: Schema.Number\`. In the messages: \`Went: { page: Schema.Number }\`.
const total = 12
Pagination(h).children(
  PaginationContent(h).children(
    PaginationItem(h).children(
      PaginationPrevious(h).disabled(model.page === 1).on("click", Msg.Went({ page: model.page - 1 })).children("Previous")
    ),
    ...paginationRange(model.page, total).map((entry) =>
      PaginationItem(h).key(String(entry)).children(
        typeof entry === "number"
          ? PaginationButton(h, { active: entry === model.page })
            .attr("aria-label", \`Page \${entry}\`)
            .on("click", Msg.Went({ page: entry }))
            .children(String(entry))
          : PaginationEllipsis(h)
      )
    ),
    PaginationItem(h).children(
      PaginationNext(h).disabled(model.page === total).on("click", Msg.Went({ page: model.page + 1 })).children("Next")
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "It's a `<nav>` landmark named by `label`, \"Pagination\" by default, holding a list. A screen reader says \"Pagination, navigation, list\" and reads each page in turn.",
    "It takes no keys of its own. Every page is a native button or link, so Tab moves between them and Enter presses them; a button also takes Space.",
    "The current page has `aria-current=\"page\"`, so it's announced as the current page. It is also filled with the brand colour, a change of shape as well as colour.",
    "A bare number is a poor name. Chain an `aria-label` such as \"Page 4\" on each page, so a screen reader says \"Page 4, current page\".",
    "`PaginationEllipsis` is `aria-hidden=\"true\"`, so the gap isn't read. Say how many pages there are elsewhere, such as \"Page 4 of 12\".",
    "Disable Previous on the first page and Next on the last with `.disabled(true)`. A disabled `PaginationLink` loses its `href`, so it leaves the Tab order, and is marked `aria-disabled=\"true\"`.",
    "With `iconOnly`, Previous and Next are named \"Previous page\" and \"Next page\". Those names are in English; for another language, chain your own `aria-label`.",
    "After a page change, move focus to the top of the results or announce the new page, or keyboard users are left at the bottom of new content."
  ],
  motion: "Each page's background, border and colour change over 150ms on hover and when it becomes current. With `prefers-reduced-motion: reduce`, Fibre's base styles make the change instant.",
  responsive: "The row doesn't wrap. Pages are 32px square, 28px at `size: \"sm\"`. With the default range, up to seven pages between text Previous and Next buttons, it is over 400px wide, more than many phones. On narrow screens, pass `iconOnly: true` to Previous and Next, which brings it to about 320px, or `paginationRange(page, total, 0)` to show fewer pages. On touch screens, prefer the default size.",
  aiNotes: [
    "Use `PaginationButton` when the page lives in the model, and `PaginationLink` with `href` when each page has its own URL. Don't mix them in one pagination.",
    "Mark exactly one page `active`.",
    "Use `paginationRange(page, total)` for the entries: it returns page numbers, 1-based, and `\"ellipsis-start\"` or `\"ellipsis-end\"` for the gaps. Key each item by its entry.",
    "Give `PaginationPrevious` and `PaginationNext` their text as children, \"Previous\" and \"Next\", unless `iconOnly` is set.",
    "Clamp the page in `update`, so it stays between 1 and the last page.",
    "Use the same `size` and `variant` on every item."
  ],
  related: ["table", "virtual-list", "stepper", "navigation-links"],
  options: {
    Pagination: {
      label: "The landmark's accessible name. \"Pagination\" when left out."
    },
    PaginationButton: {
      size: "`default` makes it 32px square, `sm` 28px with smaller text. `default` when left out.",
      variant: "`ghost` has no border until hovered; `outline` has a border and a shadow. `ghost` when left out.",
      active: "Marks the current page with `aria-current=\"page\"` and the brand fill."
    },
    PaginationLink: {
      size: "`default` makes it 32px square, `sm` 28px with smaller text. `default` when left out.",
      variant: "`ghost` has no border until hovered; `outline` has a border and a shadow. `ghost` when left out.",
      href: "The page's URL.",
      active: "Marks the current page with `aria-current=\"page\"` and the brand fill.",
      disabled: "Removes the `href`, which takes the link out of the Tab order, and sets `aria-disabled=\"true\"`. It is drawn faded."
    },
    PaginationPrevious: {
      size: "`default` makes it 32px tall, `sm` 28px with smaller text. `default` when left out.",
      variant: "`ghost` has no border until hovered; `outline` has a border and a shadow. `ghost` when left out.",
      iconOnly: "Shows only the chevron, named \"Previous page\" for screen readers. Leave out the children."
    },
    PaginationNext: {
      size: "`default` makes it 32px tall, `sm` 28px with smaller text. `default` when left out.",
      variant: "`ghost` has no border until hovered; `outline` has a border and a shadow. `ghost` when left out.",
      iconOnly: "Shows only the chevron, named \"Next page\" for screen readers. Leave out the children."
    }
  }
} satisfies Doc
