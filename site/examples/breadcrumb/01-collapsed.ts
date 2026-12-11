import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "#ui/breadcrumb"
import { MenuLinkItem, MenuPopup, MenuPositioner, MenuTrigger } from "#ui/menu"

export const meta = { title: "Collapsed levels", about: "A long trail keeps its ends and puts the middle levels in a menu behind `BreadcrumbEllipsis`, so they stay reachable." }

const hidden = [{ value: "#trusts", label: "Trusts" }, { value: "#north", label: "North site" }, { value: "#wards", label: "Wards" }]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleBreadcrumbCollapsed", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Breadcrumb(h, { label: "Collapsed path" }).children(
      BreadcrumbList(h).children(
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#home" }).children("Home")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(
          Menu(h, {
            key: "example-breadcrumb-collapsed",
            props: { open: model.open, items: hidden, sideOffset: 4 },
            onEmit: {
              RequestedOpen: () => Message.Opened({ open: true }),
              RequestedClose: () => Message.Opened({ open: false }),
              Picked: () => undefined,
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined
            },
            view: (menu) =>
              h.div.children(
                MenuTrigger(h, menu, { variant: "ghost", size: "icon-sm" }).attr("aria-label", "Show hidden levels").children(BreadcrumbEllipsis(h)),
                MenuPositioner(h, menu).children(
                  MenuPopup(h, menu).children(...hidden.map((level) => MenuLinkItem(h, menu, { value: level.value, href: level.value }).children(level.label)))
                )
              )
          })
        ),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbLink(h, { href: "#cardiology" }).children("Cardiology")),
        BreadcrumbSeparator(h),
        BreadcrumbItem(h).children(BreadcrumbPage(h).children("Bed 12"))
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "breadcrumb-collapsed" })
