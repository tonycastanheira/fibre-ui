import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  TableSortButton
} from "../../ui/table.ts"
import type { LabelFixture } from "./fixture.ts"

// Every word in a table is the caller's; it formats no numbers itself.
export default {
  component: "table",
  english: {},
  view: (h) =>
    TableContainer(h, { label: "Alunos" }).children(
      Table(h).children(
        TableCaption(h).children("Alunos"),
        TableHeader(h).children(
          TableRow(h).children(TableHead(h, { sort: "ascending" }).children(TableSortButton(h, { direction: "ascending" }).children("Nome")))
        ),
        TableBody(h).children(TableRow(h, { selected: true }).children(TableCell(h).children("Ana")))
      )
    )
} satisfies LabelFixture
