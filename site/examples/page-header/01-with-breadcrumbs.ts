import type { Html } from "effect/ui/html"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "#ui/breadcrumb"
import { buttonVariants } from "#ui/button"
import { PageHeader } from "#ui/page-header"

export const meta = { title: "With breadcrumbs", about: "`breadcrumbs` goes above the title, to say where the page sits." }

export default <Msg>(h: Html.H<Msg>) =>
  PageHeader(h, {
    level: 2,
    class: "w-full",
    breadcrumbs: Breadcrumb(h, { label: "Where this bed is" }).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#wards" }).children("Wards")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#cardiology" }).children("Cardiology")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Bed 12"))
      )
    ),
    title: "Bed 12",
    description: "Admitted on Monday. Next review at 14:00.",
    actions: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#history").children("History")
  })
