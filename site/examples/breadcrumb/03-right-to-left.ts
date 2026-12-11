import type { Html } from "effect/ui/html"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "#ui/breadcrumb"

export const meta = { title: "Right to left", about: "In a `dir=\"rtl\"` layout the trail runs from the right and the chevrons point the other way." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.attrs({ dir: "rtl", lang: "ar" }).children(
    Breadcrumb(h, { label: "مسار الصفحة" }).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#home" }).children("الرئيسية")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#projects" }).children("المشاريع")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("التقارير"))
      )
    )
  )
