import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChartColumn, Download, ReceiptText } from "lucide"
import { Icon } from "#ui/icon"
import { Sidebar } from "#ui/sidebar"

export const meta = { title: "Starts collapsed", about: "`collapsed: true` shows icons only. Each link keeps its name for a screen reader, as a tooltip on hover, and beside it on keyboard focus." }

const Message = UiSchema.TaggedEnum({ Toggled: {} })

const Demo = Html.component({ name: "ExampleSidebarCollapsed", model: Schema.Struct({ collapsed: Schema.Boolean }), message: Message }).make({
  init: () => ({ collapsed: true }),
  update: { Toggled: ($) => ({ collapsed: !$.model.collapsed }) },
  view: (h, model) =>
    h.div.class("flex h-64 w-full max-w-lg overflow-hidden rounded-md border").children(
      Sidebar(h, {
        label: "Reports navigation",
        collapsed: model.collapsed,
        onToggle: Message.Toggled(),
        current: "invoices",
        header: h.span.children("Reports"),
        groups: [{
          items: [
            { id: "overview", label: "Overview", href: "#overview", icon: Icon(h, { icon: ChartColumn }) },
            { id: "invoices", label: "Invoices", href: "#invoices", badge: "12", icon: Icon(h, { icon: ReceiptText }) },
            { id: "exports", label: "Exports", href: "#exports", icon: Icon(h, { icon: Download }) }
          ]
        }]
      }),
      h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("Invoices")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sidebar-collapsed" })
