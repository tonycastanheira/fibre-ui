import type { Html } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import { ToolbarButton, ToolbarInput, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"

export const meta = { title: "Above a table", about: "Text buttons, a link and a `ToolbarInput` last in the row, since Left and Right also move its caret." }

export default <Msg>(h: Html.H<Msg>) =>
  Toolbar(h, {
    key: "example-toolbar-search",
    props: { items: [{ value: "add" }, { value: "export" }, { value: "help" }, { value: "search" }] },
    view: (toolbar) =>
      ToolbarRoot(h, toolbar, { label: "Invoices" }).children(
        ToolbarButton(h, toolbar, { value: "add", size: "text" }).children("Add invoice"),
        ToolbarButton(h, toolbar, { value: "export", size: "text" }).children("Export"),
        ToolbarLink(h, toolbar, { value: "help", href: "#invoice-help" }).children("Help"),
        ToolbarSeparator(h, toolbar),
        ToolbarInput(h, toolbar, { value: "search", type: "search", placeholder: "Search invoices" })
      )
  })
