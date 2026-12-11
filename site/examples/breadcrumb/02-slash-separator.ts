import type { Html } from "effect/ui/html"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "#ui/breadcrumb"

export const meta = { title: "A slash between levels", about: "Give `BreadcrumbSeparator` children to draw another mark in place of the chevron." }

export default <Msg>(h: Html.H<Msg>) =>
  Breadcrumb(h, { label: "Folder path" }).children(
    BreadcrumbList(h).children(
      BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#files" }).children("Files")),
      BreadcrumbSeparator(h, { mark: "/" }),
      BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#finance" }).children("Finance")),
      BreadcrumbSeparator(h, { mark: "/" }),
      BreadcrumbItem(h).children(BreadcrumbPage(h).children("invoices-2026.xlsx"))
    )
  )
