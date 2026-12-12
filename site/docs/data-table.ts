import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "An admin list of records that lives on a server, such as people, groups, assignments or a report, where the server sorts, filters and pages.",
    "A list people search, narrow with filters, and act on in bulk, such as assigning a course to everyone who matches.",
    "Any table longer than a page, where the app fetches one page at a time."
  ],
  whenNotToUse: [
    { text: "A short table that fits on one page and needs no search, sort or selection.", instead: "table" },
    { text: "Thousands of rows held in the browser and scrolled as one list.", instead: "virtual-grid" },
    { text: "A list of people with their roles, to manage one by one.", instead: "members-list" },
    { text: "Editing cells in place. The data table only shows them." }
  ],
  usage: `
import { DataTable, TableQuery } from "#ui/data-table"

// In the model: \`query: TableQuery\`, \`page: { rows, total }\`, \`loading: Schema.Boolean\`,
// \`selected: Schema.Array(Schema.String)\` and \`allSelected: Schema.Boolean\`.
// \`Queried\` stores the query, sets \`loading\` and fetches; the answer sets \`page\`.
DataTable(h, {
  id: "learners",
  label: "Learners",
  columns: [
    { id: "name", header: "Name", cell: (learner) => learner.name, sortable: true },
    { id: "ward", header: "Ward", cell: (learner) => learner.ward, hideable: true },
    { id: "score", header: "Score", cell: (learner) => \`\${learner.score}%\`, sortable: true, align: "end" }
  ],
  rows: model.page.rows,
  rowId: (learner) => learner.id,
  rowLabel: (learner) => learner.name,
  total: model.page.total,
  query: model.query,
  loading: model.loading,
  onQuery: (query) => Msg.Queried({ query }),
  filters: [{ id: "status", label: "Status", options: [{ value: "done", label: "Completed" }, { value: "open", label: "In progress" }] }],
  selected: model.selected,
  allSelected: model.allSelected,
  onSelect: (ids, allSelected) => Msg.Selected({ ids, allSelected }),
  bulkActions: [{ id: "remove", label: "Remove", destructive: true }],
  onBulkAction: (action, ids, allSelected) => Msg.Acted({ action, ids, allSelected }),
  onRowOpen: (id) => Msg.Opened({ id })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the bar's controls, the sortable headers and the header checkbox, then to the rows, which are one Tab stop, then to the footer." },
    { keys: ["ArrowDown"], action: "On a row, moves focus to the next row. It stops at the last row; it doesn't wrap." },
    { keys: ["ArrowUp"], action: "On a row, moves focus to the row before. It stops at the first row." },
    { keys: ["Home"], action: "On a row, moves focus to the first row. `End` moves it to the last." },
    { keys: ["Space"], action: "On a row, selects it or clears it, when selection is on." },
    { keys: ["Enter"], action: "On a row, opens it with `onRowOpen`. On a sortable header, sorts by the column: ascending, then descending, then none. On a link or a button inside a cell, does what that control does; the row's keys apply only when the row itself has focus." },
    { keys: ["Escape"], action: "Closes an open filter menu, the Columns menu, the page size list or the confirm dialog, and puts focus back on its button." }
  ],
  accessibility: [
    "It is a real `table`, named by a hidden `caption` with `label`, so a screen reader announces each cell with its column header.",
    "A sorted column's header has `aria-sort`, `ascending` or `descending`. Its sort button is named by the header's text, and an arrow beside it shows the direction.",
    "While a page loads, the table has `aria-busy=\"true\"` and a spinner named \"Loading\" stands over the dimmed rows. With no rows yet, skeleton rows stand in, hidden from screen readers.",
    "After a search or a filter, once the new page has loaded, a polite live region says how many rows match, such as \"240 results\", and says it again when a new search matches the same number. Paging and sorting say nothing.",
    "Each row checkbox is named by `rowLabel`, such as \"Select Ana Costa\". Give it: \"Row 3\" says little. The header checkbox shows as mixed while some of the page is selected.",
    "The row checkboxes are out of the Tab order, since Space on the row selects. A press on one doesn't take focus, so Space never reaches the box and its row both.",
    "The selection's count, such as \"25 selected\", is a polite status, so a change to it is said.",
    "A filter button says how many values are chosen in words as well as in its badge, such as \"Status, 2 chosen\".",
    "A destructive bulk action opens an alert dialog that names the action and the count, with focus on Cancel.",
    "The pages' landmark is named after the table, such as \"Learners, pages\", so two tables on one page have different landmarks.",
    "A selected row has the brand's wash and a brand bar at its start as well as a ticked box, so the state doesn't rely on colour alone."
  ],
  motion: "The rows fade to half strength over 150ms while a page loads, the spinner turns and the skeleton rows pulse. With `prefers-reduced-motion: reduce` the fade is instant, the spinner stops and the skeletons hold still.",
  responsive:
    "The bar's controls wrap onto more lines, and the search takes the full width under 640px. The table scrolls sideways under 640px, with the checkbox column and the first column held in place. The rows scroll under a sticky header, in a box at most 70% of the screen tall. The footer's range, page size and pages wrap too. Checkboxes take presses over 24px.",
  aiNotes: [
    "The server does the work. Keep `query` in the model, fetch on `onQuery`, set `loading` until the answer comes, then pass its rows and `total`, the count matching across every page.",
    "`TableQuery` is a Schema: use it as the payload of an `HttpApi` endpoint or the args of a Command, and in `UiSchema` messages.",
    "Search, filter, sort and page size changes send page 1. A search is sent 300ms after typing stops.",
    "`onSelect` gets the ids and `allSelected`. Store both and pass them back as `selected` and `allSelected`. When `allSelected` is true, a bulk action means every row matching the query, not only the ids listed.",
    "Unticking a row while every row is selected ends \"every row\": the selection becomes the other rows on the current page, and the new count is said. Rows on other pages are no longer selected. Offer \"Select all\" again by ticking the page.",
    "Clear the selection when a search or filter changes, if a selection of rows no longer shown would surprise people.",
    "Selection is on only when `selected` and `onSelect` are both given; the Columns menu only with `onHidden`; Export CSV only with `onExport`.",
    "Give every column a unique `id`, and the table a unique `id` and `label` on the page.",
    "A cell can be text or an element, such as a `Badge`, a link or a button. A click on a cell opens the row when `onRowOpen` is given, but a click on a link, a button or a field in it is that control's own, and so are keys pressed on it."
  ],
  related: ["table", "pagination", "search-input", "menu", "checkbox", "empty", "skeleton", "alert-dialog"]
} satisfies Doc
