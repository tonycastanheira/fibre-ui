import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { MenuItem, MenuLinkItem, MenuPopup, MenuPositioner, MenuSeparator, MenuTrigger } from "#ui/menu"

export const meta = { title: "Row actions", about: "An icon-only `ghost` trigger at the end of a row, named with `aria-label`. `MenuLinkItem` is a real link." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleMenuRowActions", model: Schema.Struct({ open: Schema.Boolean }), message: Message }).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm items-center justify-between rounded-md border px-3 py-2 text-[13px]").children(
      h.span.children("Invoice 1042 · Paid"),
      Menu(h, {
        key: "example-menu-row-actions",
        props: { open: model.open, align: "end", items: [{ value: "open", label: "Open" }, { value: "download", label: "Download PDF" }, { value: "void", label: "Void invoice" }] },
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
            MenuTrigger(h, menu, { variant: "ghost", size: "icon-sm" }).attr("aria-label", "Actions for invoice 1042").children(
              h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                h.path.attrs({ d: "M3.5 8h.01M8 8h.01M12.5 8h.01", fill: "none", stroke: "currentColor", "stroke-width": "2.5", "stroke-linecap": "round" })
              )
            ),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                MenuLinkItem(h, menu, { value: "open", href: "#invoice-1042" }).children("Open"),
                MenuItem(h, menu, { value: "download" }).children("Download PDF"),
                MenuSeparator(h, menu),
                MenuItem(h, menu, { value: "void", variant: "destructive" }).children("Void invoice")
              )
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "menu-row-actions" })
