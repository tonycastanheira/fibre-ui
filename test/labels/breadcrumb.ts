import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "../../ui/breadcrumb.ts"
import type { LabelFixture } from "./fixture.ts"

// The trail's only text of its own is the landmark's name, taken as `label`.
export default {
  component: "breadcrumb",
  english: { landmark: "Breadcrumb" },
  view: (h, labels) =>
    Breadcrumb(h, { label: labels.landmark }).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "/" }).children("Início")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbEllipsis(h)),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Cursos"))
      )
    )
} satisfies LabelFixture
