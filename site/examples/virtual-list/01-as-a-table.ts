import type { Html } from "effect/ui/html"
import { VirtualList } from "effect/ui/kit"
import {
  VirtualListTable,
  VirtualListTableBody,
  VirtualListTableCell,
  VirtualListTableHead,
  VirtualListTableHeader,
  VirtualListTableRow,
  VirtualListViewport
} from "#ui/virtual-list"

export const meta = { title: "As a table", about: "`VirtualListTable` keeps real table semantics. The header is row 1, so pass `firstPosition: 2` and count it in `setSize`." }

const visits = Array.from({ length: 5_000 }, (_, index) => ({
  id: `visit-${index}`,
  date: `${(index % 28) + 1} Nov`,
  ward: `Ward ${(index % 9) + 1}`,
  minutes: 10 + ((index * 37) % 50)
}))

export default <Msg>(h: Html.H<Msg>) =>
  VirtualList(h, {
    key: "virtual-list-as-a-table",
    props: { count: visits.length, itemSize: 36, initialCount: 12, firstPosition: 2, setSize: visits.length + 1 },
    view: (virtualList) =>
      VirtualListViewport(h, virtualList, { label: "Ward visits", class: "h-72 max-w-md" }).children(
        VirtualListTable(h, virtualList).attr("aria-label", "Ward visits").children(
          VirtualListTableHeader(h).children(
            h.tr.attr("aria-rowindex", "1").children(
              VirtualListTableHead(h).children("Date"),
              VirtualListTableHead(h).children("Ward"),
              VirtualListTableHead(h, { class: "text-end" }).children("Minutes")
            )
          ),
          VirtualListTableBody(h, virtualList).children(
            virtualList.items.map((index) => {
              const visit = visits[index]
              return visit === undefined ? "" : VirtualListTableRow(h, virtualList, { index, key: visit.id }).children(
                VirtualListTableCell(h).children(visit.date),
                VirtualListTableCell(h).children(visit.ward),
                VirtualListTableCell(h, { class: "text-end" }).children(String(visit.minutes))
              )
            })
          )
        )
      )
  })
