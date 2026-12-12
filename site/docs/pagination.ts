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
      PaginationPrevious(h, { disabled: model.page === 1 }).on("click", Msg.Went({ page: model.page - 1 })).children("Previous")
    ),
    ...paginationRange({ page: model.page, total }).map((entry) =>
      PaginationItem(h).key(String(entry)).children(
        typeof entry === "number"
          ? PaginationButton(h, { active: entry === model.page, page: entry })
            .on("click", Msg.Went({ page: entry }))
          : PaginationEllipsis(h)
      )
    ),
    PaginationItem(h).children(
      PaginationNext(h, { disabled: model.page === total }).on("click", Msg.Went({ page: model.page + 1 })).children("Next")
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "It's a `<nav>` landmark named by `label`, \"Pagination\" by default, holding a list. A screen reader says \"Pagination, navigation, list\" and reads each page in turn.",
    "It takes no keys of its own. Every page is a native button or link, so Tab moves between them and Enter presses them; a button also takes Space.",
    "The current page has `aria-current=\"page\"`, so it's announced as the current page. It is also filled with the brand colour and drawn bolder, a change of shape and weight as well as colour.",
    "A bare number is a poor name. Give each page its `page` number, which names it \"Page 4\" (`labels.page`), or chain an `aria-label` of your own, so a screen reader says \"Page 4, current page\".",
    "`PaginationEllipsis` is `aria-hidden=\"true\"`, so the gap isn't read. Say how many pages there are elsewhere, such as \"Page 4 of 12\".",
    "Turn Previous off on the first page and Next on the last with `disabled: true`. It is marked `aria-disabled=\"true\"`, fades and ignores the pointer, but keeps focus, so pressing Next onto the last page doesn't drop keyboard users on the page's body, as the `disabled` attribute would. A disabled `PaginationLink` loses its `href` instead, so it leaves the Tab order, and is marked `aria-disabled=\"true\"`.",
    "With `iconOnly`, Previous and Next are named \"Previous page\" and \"Next page\". Pass `labels` with `previous` and `next` for another language.",
    "After a page change, move focus to the top of the results or announce the new page, or keyboard users are left at the bottom of new content."
  ],
  motion: "Each page's background and colour change over the theme's fast duration (150ms by default) on hover and when it becomes current. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "The row wraps onto another line rather than run past a narrow container. Pages are at least 34px square, 28px at `size: \"sm\"`. With the default range, up to seven pages between text Previous and Next buttons, it is about 400px wide, more than many phones. On narrow screens, pass `iconOnly: true` to Previous and Next, or `paginationRange({ page, total, siblings: 0 })` to show fewer pages, so it stays on one line. On touch screens, prefer the default size.",
  aiNotes: [
    "Pass `labels` (a `Partial<PaginationLabels>`) to translate the landmark's name, the icon-only Previous and Next names and `page`, a function that names a page. Give `PaginationButton` or `PaginationLink` a `page` number and a `locale` to have it write and name the page itself.",
    "Use `PaginationButton` when the page lives in the model, and `PaginationLink` with `href` when each page has its own URL. Don't mix them in one pagination.",
    "Mark exactly one page `active`.",
    "Use `paginationRange({ page, total })` for the entries: it returns page numbers, 1-based, and `\"ellipsis-start\"` or `\"ellipsis-end\"` for the gaps. Key each item by its entry.",
    "Give `PaginationPrevious` and `PaginationNext` their text as children, \"Previous\" and \"Next\", unless `iconOnly` is set.",
    "Pass `disabled` to `PaginationPrevious` and `PaginationNext` on the first and last page, never the `disabled` attribute, which drops focus. `Enter` and `Space` still click a disabled one, so clamp the page in `update`, so it stays between 1 and the last page.",
    "Use the same `size` and `variant` on every item."
  ],
  related: ["table", "virtual-list", "stepper", "navigation-links"]
} satisfies Doc
